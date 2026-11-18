import datetime
from typing import List, Dict, Any, Optional
from dataclasses import dataclass
from .scoring import calculate_scheduling_score


@dataclass
class CandidateSlot:
    hour: int
    time_label: str
    renewable_pct: float
    carbon_intensity: float
    offset_hours: int
    score: float
    reason: str


def allocate_task_to_node(
    task: Dict[str, Any],
    nodes: List[Dict[str, Any]],
    forecast_windows: List[Dict[str, Any]],
    weights: Optional[Dict[str, float]] = None
) -> Dict[str, Any]:
    """
    Evaluates candidate time slots and active nodes for a given task.
    Filters out nodes with insufficient CPU capacity or RAM.
    Selects the optimal node and execution window maximizing GreenGrid score.
    """
    req_memory_gb = float(task.get("required_memory_gb", 1.0))
    duration_minutes = float(task.get("estimated_duration_minutes", 10.0))
    priority = task.get("priority", "Medium")
    allow_postponement = bool(task.get("allow_postponement", True))
    
    # Check deadline
    deadline_str = task.get("deadline")
    hours_to_deadline = 24.0
    if deadline_str:
        try:
            deadline_dt = datetime.datetime.fromisoformat(deadline_str.replace("Z", "+00:00"))
            now_dt = datetime.datetime.now(deadline_dt.tzinfo)
            delta = (deadline_dt - now_dt).total_seconds() / 3600.0
            hours_to_deadline = max(0.5, delta)
        except Exception:
            hours_to_deadline = 12.0

    # 1. Filter qualified nodes
    qualified_nodes = []
    for node in nodes:
        if node.get("status") not in ["Available", "Idle", "Online"]:
            continue
        avail_ram = float(node.get("available_memory_gb", 0.0))
        cpu_load = float(node.get("cpu_usage_pct", 20.0))
        
        # Node must have at least required RAM and CPU load < 95%
        if avail_ram >= req_memory_gb and cpu_load < 95.0:
            qualified_nodes.append(node)

    if not qualified_nodes:
        return {
            "success": False,
            "status": "Unscheduled",
            "reason": f"No available computing nodes meet requirements (Need {req_memory_gb} GB RAM and idle CPU).",
            "recommended_slot": None,
            "assigned_node": None,
            "score": 0.0,
            "score_breakdown": None
        }

    # 2. Evaluate time windows
    max_lookahead = int(min(24, max(1, hours_to_deadline))) if allow_postponement else 1
    eval_windows = forecast_windows[:max_lookahead]

    best_match = None
    highest_score = -1e9

    for window in eval_windows:
        slot_hour = window["hour"]
        ren_pct = window["total_renewable_pct"]
        carb_intensity = window["carbon_intensity"]
        offset_hrs = window.get("offset_hours", 0)

        for node in qualified_nodes:
            cpu_util = float(node.get("cpu_usage_pct", 20.0))
            total_ram = float(node.get("total_memory_gb", 8.0))
            avail_ram = float(node.get("available_memory_gb", 4.0))
            ram_util_pct = ((total_ram - avail_ram) / total_ram * 100.0) if total_ram > 0 else 50.0

            score_res = calculate_scheduling_score(
                renewable_pct=ren_pct,
                carbon_intensity_g_kwh=carb_intensity,
                hours_until_deadline=hours_to_deadline - offset_hrs,
                task_priority=priority,
                node_cpu_utilization_pct=cpu_util,
                node_memory_used_pct=ram_util_pct,
                weights=weights
            )

            score_val = score_res["final_score"]

            if score_val > highest_score:
                highest_score = score_val
                best_match = {
                    "node": node,
                    "window": window,
                    "score_res": score_res,
                    "offset_hours": offset_hrs
                }

    if not best_match:
        return {
            "success": False,
            "status": "Unscheduled",
            "reason": "Could not compute optimal slot within deadline constraints.",
            "recommended_slot": None,
            "assigned_node": None,
            "score": 0.0,
            "score_breakdown": None
        }

    chosen_node = best_match["node"]
    chosen_window = best_match["window"]
    score_details = best_match["score_res"]
    offset = best_match["offset_hours"]

    if offset == 0:
        time_desc = f"Immediate execution ({chosen_window['time']}) - Grid has {chosen_window['total_renewable_pct']}% clean renewable energy"
    else:
        time_desc = f"Deferred execution at {chosen_window['time']} (+{offset}h) - Peak renewable availability ({chosen_window['total_renewable_pct']}%) and low carbon ({chosen_window['carbon_intensity']} g/kWh)"

    return {
        "success": True,
        "status": "Scheduled",
        "assigned_node_id": chosen_node["node_id"],
        "assigned_node_name": chosen_node.get("name", chosen_node["node_id"]),
        "scheduled_time": chosen_window["time"],
        "scheduled_hour": chosen_window["hour"],
        "offset_hours": offset,
        "score": score_details["final_score"],
        "score_breakdown": score_details["components"],
        "renewable_pct": chosen_window["total_renewable_pct"],
        "carbon_intensity": chosen_window["carbon_intensity"],
        "reason": time_desc
    }
