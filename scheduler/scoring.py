from typing import Dict, Any

# Configurable default weights (sum to ~1.0 or normalized)
DEFAULT_WEIGHTS = {
    "w1_renewable": 0.45,   # Reward for higher renewable availability
    "w2_carbon": 0.25,      # Penalty for higher carbon intensity
    "w3_urgency": 0.15,     # Urgency factor if near deadline
    "w4_node_util": 0.15,   # Load balancing penalty for busy nodes
}


def normalize_score(value: float, min_val: float, max_val: float) -> float:
    """Normalizes any metric into a 0.0 to 1.0 range safely."""
    if max_val - min_val == 0:
        return 0.5
    normalized = (value - min_val) / (max_val - min_val)
    return max(0.0, min(1.0, normalized))


def calculate_scheduling_score(
    renewable_pct: float,               # 0 - 100%
    carbon_intensity_g_kwh: float,      # e.g., 100 - 500 g CO2/kWh
    hours_until_deadline: float,        # e.g., 0.5 - 24 hours
    task_priority: str,                 # "Low", "Medium", "High"
    node_cpu_utilization_pct: float,    # 0 - 100%
    node_memory_used_pct: float,        # 0 - 100%
    weights: Dict[str, float] = None
) -> Dict[str, Any]:
    """
    Computes GreenGrid Renewable-Aware Scheduling Score:
    Score = (W1 * Renewable Availability) 
          - (W2 * Carbon Intensity) 
          - (W3 * Deadline Urgency Penalty) 
          - (W4 * Node Utilization Penalty)
    
    All components normalized to [0, 1]. Final score scaled to 0 - 100.
    """
    if weights is None:
        weights = DEFAULT_WEIGHTS

    w1 = weights.get("w1_renewable", 0.45)
    w2 = weights.get("w2_carbon", 0.25)
    w3 = weights.get("w3_urgency", 0.15)
    w4 = weights.get("w4_node_util", 0.15)

    # 1. Renewable availability normalized (0 to 1)
    norm_renewable = max(0.0, min(1.0, renewable_pct / 100.0))

    # 2. Carbon intensity normalized (100 is cleanest, 500 is worst)
    norm_carbon = normalize_score(carbon_intensity_g_kwh, 100.0, 500.0)

    # 3. Urgency penalty (if deadline is very close, we might have to accept less renewable energy)
    # Priority factor
    priority_mult = {"Low": 0.7, "Medium": 1.0, "High": 1.4}.get(task_priority, 1.0)
    urgency_raw = (1.0 / max(0.1, hours_until_deadline)) * priority_mult
    norm_urgency = max(0.0, min(1.0, urgency_raw / 3.0))

    # 4. Node utilization penalty (blend of CPU and RAM load)
    blended_util = (node_cpu_utilization_pct * 0.6 + node_memory_used_pct * 0.4) / 100.0
    norm_util = max(0.0, min(1.0, blended_util))

    # Calculate weighted raw score
    # High renewable is positive; high carbon is penalty; extreme urgency penalty; overloaded node penalty
    positive_component = w1 * norm_renewable
    negative_component = (w2 * norm_carbon) + (w3 * norm_urgency * 0.5) + (w4 * norm_util)
    
    raw_score = positive_component - negative_component
    # Map raw_score from roughly [-0.7, +0.5] to a clean [0, 100] scale
    final_score = round(max(5.0, min(99.5, (raw_score + 0.5) * 100.0)), 1)

    return {
        "final_score": final_score,
        "raw_score": round(raw_score, 4),
        "components": {
            "renewable_score": round(norm_renewable * 100, 1),
            "carbon_penalty": round(norm_carbon * 100, 1),
            "urgency_penalty": round(norm_urgency * 100, 1),
            "node_util_penalty": round(norm_util * 100, 1),
        },
        "weights_applied": {
            "w1_renewable": w1,
            "w2_carbon": w2,
            "w3_urgency": w3,
            "w4_node_util": w4
        }
    }
