import datetime
from typing import List, Dict, Any, Optional
from .energy_data import get_24h_energy_profile, energy_engine


def get_forecast_windows(hours_ahead: int = 24) -> List[Dict[str, Any]]:
    profile = get_24h_energy_profile()
    curr_hour = energy_engine.simulated_hour
    
    forecast = []
    for step in range(hours_ahead):
        h = (curr_hour + step) % 24
        item = dict(profile[h])
        item["offset_hours"] = step
        item["projected_datetime"] = (
            datetime.datetime.now() + datetime.timedelta(hours=step)
        ).strftime("%Y-%m-%d %H:00")
        forecast.append(item)
    return forecast


def find_optimal_energy_windows(
    duration_hours: float = 1.0, 
    max_lookahead_hours: int = 12
) -> List[Dict[str, Any]]:
    """
    Finds contiguous or single time windows with the highest renewable energy percentage
    and lowest carbon intensity within the lookahead horizon.
    """
    forecast = get_forecast_windows(max_lookahead_hours)
    
    # Sort windows by renewable percentage descending, then carbon intensity ascending
    ranked = sorted(
        forecast, 
        key=lambda x: (-x["total_renewable_pct"], x["carbon_intensity"])
    )
    
    return ranked[:5]
