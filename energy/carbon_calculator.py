from typing import Dict, Any

# Standard reference:
# Coal grid: ~850-950 g CO2/kWh
# Natural Gas grid: ~400-500 g CO2/kWh
# Mixed standard grid average: ~420 g CO2/kWh
# Solar/Wind lifecycle: ~15-30 g CO2/kWh
BASELINE_GRID_CARBON_INTENSITY = 420.0  # g CO2e / kWh


def calculate_emissions(energy_kwh: float, carbon_intensity_g_per_kwh: float) -> float:
    """
    Carbon Emissions (kg CO2e) = Energy Consumption (kWh) * (Carbon Intensity (g CO2e/kWh) / 1000)
    """
    return round((energy_kwh * (carbon_intensity_g_per_kwh / 1000.0)), 4)


def calculate_avoided_emissions(
    energy_kwh: float, 
    optimized_carbon_intensity: float, 
    baseline_carbon_intensity: float = BASELINE_GRID_CARBON_INTENSITY
) -> Dict[str, Any]:
    baseline_emissions = calculate_emissions(energy_kwh, baseline_carbon_intensity)
    optimized_emissions = calculate_emissions(energy_kwh, optimized_carbon_intensity)
    avoided_kg = max(0.0, round(baseline_emissions - optimized_emissions, 4))
    reduction_pct = round(((baseline_emissions - optimized_emissions) / baseline_emissions * 100), 1) if baseline_emissions > 0 else 0.0
    
    return {
        "energy_kwh": round(energy_kwh, 4),
        "baseline_carbon_intensity": baseline_carbon_intensity,
        "optimized_carbon_intensity": optimized_carbon_intensity,
        "baseline_emissions_kg": baseline_emissions,
        "optimized_emissions_kg": optimized_emissions,
        "avoided_carbon_kg": avoided_kg,
        "reduction_percentage": reduction_pct,
        # Equivalencies for intuitive green display
        "trees_equivalent_daily": round(avoided_kg * 0.045, 2), # 1 tree absorbs ~22kg CO2/year (~0.06 kg/day)
        "car_km_avoided": round(avoided_kg * 5.8, 1) # Avg car emits ~170g CO2/km
    }
