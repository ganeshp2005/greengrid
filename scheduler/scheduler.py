import datetime
from typing import List, Dict, Any, Optional
from .allocation import allocate_task_to_node
from .scoring import DEFAULT_WEIGHTS


class GreenGridScheduler:
    def __init__(self, weights: Optional[Dict[str, float]] = None):
        self.weights = weights or dict(DEFAULT_WEIGHTS)
        self.last_run_timestamp = None
        self.history = []

    def set_weights(self, weights: Dict[str, float]):
        self.weights.update(weights)

    def run_scheduling_cycle(
        self,
        pending_tasks: List[Dict[str, Any]],
        available_nodes: List[Dict[str, Any]],
        forecast_windows: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Executes the full 10-step renewable-aware scheduling cycle:
        Step 1: Receive tasks.
        Step 2: Check postponement permission and deadline.
        Step 3: Retrieve renewable energy forecast.
        Step 4: Identify available smart-home computing nodes.
        Step 5: Check device capacity & task requirements.
        Step 6: Calculate best feasible execution window.
        Step 7: Select best node.
        Step 8: Allocate task.
        Step 9: Output allocation recommendation & score.
        Step 10: Record results.
        """
        self.last_run_timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        results = []
        allocated_count = 0
        deferred_count = 0
        immediate_count = 0

        # Sort tasks by priority (High first) then deadline
        priority_rank = {"High": 0, "Medium": 1, "Low": 2}
        sorted_tasks = sorted(
            pending_tasks, 
            key=lambda t: (priority_rank.get(t.get("priority", "Medium"), 1))
        )

        # Temporary copy of nodes to adjust load as tasks get scheduled in this cycle
        simulated_nodes = [dict(n) for n in available_nodes]

        for task in sorted_tasks:
            alloc_result = allocate_task_to_node(
                task=task,
                nodes=simulated_nodes,
                forecast_windows=forecast_windows,
                weights=self.weights
            )
            
            task_result = {
                "task_id": task.get("id") or task.get("task_id"),
                "task_name": task.get("name"),
                "task_type": task.get("task_type"),
                "priority": task.get("priority"),
                "allocation": alloc_result
            }
            results.append(task_result)

            if alloc_result["success"]:
                allocated_count += 1
                if alloc_result["offset_hours"] > 0:
                    deferred_count += 1
                else:
                    immediate_count += 1

                # Update the simulated node's cpu/ram so next task balances properly
                for n in simulated_nodes:
                    if n["node_id"] == alloc_result["assigned_node_id"]:
                        n["available_memory_gb"] = max(0.5, float(n.get("available_memory_gb", 4.0)) - float(task.get("required_memory_gb", 1.0)))
                        n["cpu_usage_pct"] = min(95.0, float(n.get("cpu_usage_pct", 20.0)) + 15.0)
                        break

        summary = {
            "timestamp": self.last_run_timestamp,
            "tasks_evaluated": len(pending_tasks),
            "allocated_count": allocated_count,
            "immediate_count": immediate_count,
            "deferred_count": deferred_count,
            "unallocated_count": len(pending_tasks) - allocated_count,
            "weights_used": self.weights,
            "task_allocations": results
        }

        self.history.append(summary)
        return summary


_scheduler_instance = GreenGridScheduler()


def get_scheduler_instance() -> GreenGridScheduler:
    return _scheduler_instance
