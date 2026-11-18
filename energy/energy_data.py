import datetime
import math
import random
from typing import Dict, List, Any

# Baseline 24-hour renewable profile
# Reflects realistic diurnal solar peak and typical coastal/plains wind patterns
HOURLY_BASE_PROFILE = [
    {"hour": 0, "time": "12:00 AM", "solar": 0.0, "wind": 52.0, "carbon_intensity": 390.0},
    {"hour": 1, "time": "01:00 AM", "solar": 0.0, "wind": 58.0, "carbon_intensity": 375.0},
    {"hour": 2, "time": "02:00 AM", "solar": 0.0, "wind": 64.0, "carbon_intensity": 350.0},
    {"hour": 3, "time": "03:00 AM", "solar": 0.0, "wind": 66.0, "carbon_intensity": 340.0},
    {"hour": 4, "time": "04:00 AM", "solar": 0.0, "wind": 60.0, "carbon_intensity": 355.0},
    {"hour": 5, "time": "05:00 AM", "solar": 2.0, "wind": 54.0, "carbon_intensity": 370.0},
    {"hour": 6, "time": "06:00 AM", "solar": 12.0, "wind": 45.0, "carbon_intensity": 410.0},
    {"hour": 7, "time": "07:00 AM", "solar": 28.0, "wind": 38.0, "carbon_intensity": 430.0},
    {"hour": 8, "time": "08:00 AM", "solar": 48.0, "wind": 32.0, "carbon_intensity": 360.0},
    {"hour": 9, "time": "09:00 AM", "solar": 68.0, "wind": 28.0, "carbon_intensity": 290.0},
    {"hour": 10, "time": "10:00 AM", "solar": 84.0, "wind": 26.0, "carbon_intensity": 210.0},
    {"hour": 11, "time": "11:00 AM", "solar": 94.0, "wind": 25.0, "carbon_intensity": 150.0},
    {"hour": 12, "time": "12:00 PM", "solar": 98.0, "wind": 24.0, "carbon_intensity": 125.0},
    {"hour": 13, "time": "01:00 PM", "solar": 95.0, "wind": 25.0, "carbon_intensity": 135.0},
    {"hour": 14, "time": "02:00 PM", "solar": 88.0, "wind": 30.0, "carbon_intensity": 170.0},
    {"hour": 15, "time": "03:00 PM", "solar": 70.0, "wind": 36.0, "carbon_intensity": 230.0},
    {"hour": 16, "time": "04:00 PM", "solar": 46.0, "wind": 42.0, "carbon_intensity": 310.0},
    {"hour": 17, "time": "05:00 PM", "solar": 22.0, "wind": 48.0, "carbon_intensity": 390.0},
    {"hour": 18, "time": "06:00 PM", "solar": 4.0, "wind": 52.0, "carbon_intensity": 465.0},
    {"hour": 19, "time": "07:00 PM", "solar": 0.0, "wind": 55.0, "carbon_intensity": 490.0},
    {"hour": 20, "time": "08:00 PM", "solar": 0.0, "wind": 53.0, "carbon_intensity": 480.0},
    {"hour": 21, "time": "09:00 PM", "solar": 0.0, "wind": 50.0, "carbon_intensity": 450.0},
    {"hour": 22, "time": "10:00 PM", "solar": 0.0, "wind": 48.0, "carbon_intensity": 420.0},
    {"hour": 23, "time": "11:00 PM", "solar": 0.0, "wind": 50.0, "carbon_intensity": 405.0},
]


class EnergyEngine:
    def __init__(self):
        # Default active hour for demo is 12:00 PM (peak renewable) or current local hour
        self.simulated_hour = 12
        self.weather_condition = "Sunny / High Irradiance"
        self.grid_region = "Regional Eco-Grid (Simulated CAISO/ENTSO-E)"

    def set_simulated_hour(self, hour: int):
        self.simulated_hour = max(0, min(23, hour))

    def get_profile(self) -> List[Dict[str, Any]]:
        result = []
        for item in HOURLY_BASE_PROFILE:
            solar = item["solar"]
            wind = item["wind"]
            # Total renewable share (blended solar + wind, max 100%)
            total_renewable = min(100.0, round(solar * 0.65 + wind * 0.35, 1))
            fossil_share = round(100.0 - total_renewable, 1)
            
            is_green_window = total_renewable >= 65.0 or item["carbon_intensity"] <= 200.0
            
            result.append({
                "hour": item["hour"],
                "time": item["time"],
                "solar": round(solar, 1),
                "wind": round(wind, 1),
                "total_renewable_pct": total_renewable,
                "fossil_pct": fossil_share,
                "carbon_intensity": item["carbon_intensity"], # g CO2e / kWh
                "is_green_window": is_green_window,
                "is_current": (item["hour"] == self.simulated_hour)
            })
        return result

    def get_current(self) -> Dict[str, Any]:
        profile = self.get_profile()
        current_data = profile[self.simulated_hour]
        return {
            "current_hour": self.simulated_hour,
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "time_label": current_data["time"],
            "solar_pct": current_data["solar"],
            "wind_pct": current_data["wind"],
            "total_renewable_pct": current_data["total_renewable_pct"],
            "fossil_pct": current_data["fossil_pct"],
            "carbon_intensity": current_data["carbon_intensity"],
            "is_green_window": current_data["is_green_window"],
            "weather_condition": self.weather_condition,
            "grid_region": self.grid_region,
            "grid_frequency_hz": 50.02,
            "solar_radiation_w_m2": 850 if 9 <= self.simulated_hour <= 16 else 0
        }


# Singleton engine instance
energy_engine = EnergyEngine()


def get_current_energy_state() -> Dict[str, Any]:
    return energy_engine.get_current()


def get_24h_energy_profile() -> List[Dict[str, Any]]:
    return energy_engine.get_profile()
