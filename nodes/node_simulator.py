import datetime
import random
import time
from typing import List, Dict, Any, Optional

DEFAULT_SMART_HOMES = [
    {
        "node_id": "HOME001",
        "home_name": "Home A (Green Oasis)",
        "owner_name": "Alice Vance",
        "location": "Oakland, CA (Grid Zone 4)",
        "device_type": "Raspberry Pi 5 Octa-Cluster (8-Node Edge Fabric)",
        "cpu_capacity_pct": 80.0,
        "cpu_usage_pct": 24.5,
        "total_memory_gb": 16.0,
        "available_memory_gb": 8.0,
        "computing_power_kw": 0.15,
        "solar_capacity_kw": 4.8,
        "battery_storage_kwh": 10.0,
        "status": "Available",
        "ip_address": "192.168.1.101",
        "reputation_score": 98.4,
        "total_tasks_completed": 47,
        "green_points": 580,
        # Real-World Physical Appliances & Energy Devices
        "real_world_devices": {
            "solar_inverter": {
                "name": "Enphase IQ8+ Microinverter Array (16x Panels)",
                "dc_voltage_v": 384.2,
                "dc_current_a": 12.5,
                "ac_output_kw": 4.52,
                "efficiency_pct": 97.4,
                "inverter_temp_c": 39.8,
                "status": "Generating (Peak Solar)"
            },
            "battery_storage": {
                "name": "Tesla Powerwall 3 (LFP Cell Architecture)",
                "soc_pct": 86.5,
                "capacity_kwh": 13.5,
                "current_flow_kw": +2.8, # + charging, - discharging
                "cell_health_pct": 99.4,
                "temperature_c": 24.8,
                "operating_mode": "Self-Powered (Zero Grid Draw)"
            },
            "ev_charger": {
                "name": "Wallbox Quasar 2 (Bidirectional V2H Charger)",
                "connected_vehicle": "Hyundai Ioniq 5 (77.4 kWh Battery)",
                "ev_battery_soc_pct": 74.0,
                "charging_power_kw": 6.8,
                "smart_profile": "Solar Surplus Charging Only"
            },
            "compute_appliance": {
                "name": "Raspberry Pi 5 Octa-Cluster (PoE+ Rack)",
                "cpu_cores": 32,
                "clock_ghz": 2.4,
                "cpu_temperature_c": 46.2,
                "fan_rpm": 2800,
                "tdp_watts": 85
            },
            "hvac_heat_pump": {
                "name": "Mitsubishi Smart Hyper-Heating Heat Pump",
                "indoor_temp_c": 21.5,
                "target_temp_c": 22.0,
                "power_draw_kw": 0.72,
                "thermal_inertia": "High (Pre-cooled via Solar)"
            }
        }
    },
    {
        "node_id": "HOME002",
        "home_name": "Home B (Solar Ridge)",
        "owner_name": "Bob Chen",
        "location": "Berkeley, CA (Grid Zone 2)",
        "device_type": "Intel NUC 13 Pro Mini-PC (12-Core Residential Server)",
        "cpu_capacity_pct": 60.0,
        "cpu_usage_pct": 32.0,
        "total_memory_gb": 16.0,
        "available_memory_gb": 8.0,
        "computing_power_kw": 0.12,
        "solar_capacity_kw": 3.2,
        "battery_storage_kwh": 6.5,
        "status": "Available",
        "ip_address": "192.168.1.102",
        "reputation_score": 95.0,
        "total_tasks_completed": 35,
        "green_points": 420,
        "real_world_devices": {
            "solar_inverter": {
                "name": "SolarEdge Energy Hub SE7600H-US",
                "dc_voltage_v": 365.0,
                "dc_current_a": 8.7,
                "ac_output_kw": 3.12,
                "efficiency_pct": 98.2,
                "inverter_temp_c": 41.5,
                "status": "Active Photovoltaic Feed"
            },
            "battery_storage": {
                "name": "Enphase IQ Battery 5P",
                "soc_pct": 72.0,
                "capacity_kwh": 5.0,
                "current_flow_kw": +1.4,
                "cell_health_pct": 98.7,
                "temperature_c": 26.1,
                "operating_mode": "Peak Shaving"
            },
            "ev_charger": {
                "name": "Tesla Universal Wall Connector 48A",
                "connected_vehicle": "Tesla Model Y Long Range",
                "ev_battery_soc_pct": 62.0,
                "charging_power_kw": 5.2,
                "smart_profile": "Green Energy Sync"
            },
            "compute_appliance": {
                "name": "Intel NUC 13 Pro (Core i7-1360P)",
                "cpu_cores": 12,
                "clock_ghz": 3.6,
                "cpu_temperature_c": 51.0,
                "fan_rpm": 2200,
                "tdp_watts": 65
            },
            "hvac_heat_pump": {
                "name": "Daikin SkyAir Inverter Heat Pump",
                "indoor_temp_c": 22.0,
                "target_temp_c": 22.0,
                "power_draw_kw": 0.55,
                "thermal_inertia": "Medium"
            }
        }
    },
    {
        "node_id": "HOME003",
        "home_name": "Home C (Windy Peak)",
        "owner_name": "Catherine Diaz",
        "location": "San Francisco, CA (Grid Zone 1)",
        "device_type": "AMD Ryzen 9 7950X + Nvidia Jetson Orin Nano Workstation",
        "cpu_capacity_pct": 90.0,
        "cpu_usage_pct": 88.5,
        "total_memory_gb": 32.0,
        "available_memory_gb": 16.0,
        "computing_power_kw": 0.20,
        "solar_capacity_kw": 6.0,
        "battery_storage_kwh": 13.5,
        "status": "Busy",
        "ip_address": "192.168.1.103",
        "reputation_score": 99.1,
        "total_tasks_completed": 62,
        "green_points": 790,
        "real_world_devices": {
            "solar_inverter": {
                "name": "SMA Sunny Boy 6.0-US Smart Grid Inverter",
                "dc_voltage_v": 412.0,
                "dc_current_a": 14.1,
                "ac_output_kw": 5.82,
                "efficiency_pct": 98.6,
                "inverter_temp_c": 44.0,
                "status": "Peak Power Point Tracking (MPPT)"
            },
            "battery_storage": {
                "name": "Tesla Powerwall+ 13.5kWh Dual Pack",
                "soc_pct": 94.0,
                "capacity_kwh": 27.0,
                "current_flow_kw": +4.1,
                "cell_health_pct": 99.8,
                "temperature_c": 23.2,
                "operating_mode": "Autonomous Clean Dispatch"
            },
            "ev_charger": {
                "name": "ChargePoint Home Flex 50A",
                "connected_vehicle": "Rivian R1T Dual Motor (135 kWh Pack)",
                "ev_battery_soc_pct": 81.0,
                "charging_power_kw": 9.6,
                "smart_profile": "Dynamic Solar Balancing"
            },
            "compute_appliance": {
                "name": "AMD Ryzen 9 + Nvidia Jetson Orin AI Edge Workstation",
                "cpu_cores": 16,
                "clock_ghz": 4.5,
                "cpu_temperature_c": 64.5,
                "fan_rpm": 3400,
                "tdp_watts": 170
            },
            "hvac_heat_pump": {
                "name": "Carrier Infinity 24 Greenspeed Heat Pump",
                "indoor_temp_c": 21.0,
                "target_temp_c": 21.0,
                "power_draw_kw": 0.88,
                "thermal_inertia": "High"
            }
        }
    },
    {
        "node_id": "HOME004",
        "home_name": "Home D (Harbor Eco-Pod)",
        "owner_name": "David Kim",
        "location": "San Jose, CA (Grid Zone 5)",
        "device_type": "Synology DiskStation DS923+ / Low-Power Intel Eco-NAS",
        "cpu_capacity_pct": 40.0,
        "cpu_usage_pct": 12.0,
        "total_memory_gb": 8.0,
        "available_memory_gb": 4.0,
        "computing_power_kw": 0.08,
        "solar_capacity_kw": 2.5,
        "battery_storage_kwh": 0.0,
        "status": "Offline",
        "ip_address": "192.168.1.104",
        "reputation_score": 88.2,
        "total_tasks_completed": 14,
        "green_points": 180,
        "real_world_devices": {
            "solar_inverter": {
                "name": "Fronius Primo 3.8-1 String Inverter",
                "dc_voltage_v": 280.0,
                "dc_current_a": 5.4,
                "ac_output_kw": 1.48,
                "efficiency_pct": 96.8,
                "inverter_temp_c": 34.2,
                "status": "Standby / Maintenance Mode"
            },
            "battery_storage": {
                "name": "No Residential BESS Installed (Direct Grid Tie)",
                "soc_pct": 0.0,
                "capacity_kwh": 0.0,
                "current_flow_kw": 0.0,
                "cell_health_pct": 100.0,
                "temperature_c": 20.0,
                "operating_mode": "Direct Inverter Feed"
            },
            "ev_charger": {
                "name": "Leviton Level 2 Home EV Charger",
                "connected_vehicle": "Nissan Leaf (40 kWh)",
                "ev_battery_soc_pct": 92.0,
                "charging_power_kw": 0.0,
                "smart_profile": "Idle / Fully Charged"
            },
            "compute_appliance": {
                "name": "Synology DS923+ (AMD Embedded R1600)",
                "cpu_cores": 4,
                "clock_ghz": 2.6,
                "cpu_temperature_c": 38.0,
                "fan_rpm": 1100,
                "tdp_watts": 28
            },
            "hvac_heat_pump": {
                "name": "Nest Learning Smart Thermostat System",
                "indoor_temp_c": 23.5,
                "target_temp_c": 23.0,
                "power_draw_kw": 0.35,
                "thermal_inertia": "Low"
            }
        }
    }
]


class NodeSimulator:
    def __init__(self):
        self.nodes = [dict(item) for item in DEFAULT_SMART_HOMES]
        self.p2p_gossip_log = [
            {
                "timestamp": datetime.datetime.now().strftime("%H:%M:%S"),
                "sender": "HOME001",
                "recipient": "BROADCAST",
                "event_type": "REAL_DEVICE_STATUS",
                "message": "HOME001 Enphase IQ8+ Solar: 4.52 kW AC active | Powerwall: 86.5% SoC"
            },
            {
                "timestamp": datetime.datetime.now().strftime("%H:%M:%S"),
                "sender": "HOME002",
                "recipient": "BROADCAST",
                "event_type": "CAPACITY_ANNOUNCE",
                "message": "HOME002 Intel NUC 13 Pro reports 8.0 GB RAM free | Quasar EV connected"
            },
            {
                "timestamp": datetime.datetime.now().strftime("%H:%M:%S"),
                "sender": "HOME003",
                "recipient": "BROADCAST",
                "event_type": "LOAD_UPDATE",
                "message": "HOME003 Jetson Orin GPU cluster loaded: SolarEdge generating 5.82 kW"
            }
        ]

    def get_all_nodes(self) -> List[Dict[str, Any]]:
        # Add slight natural fluctuation to CPU usage and real solar voltage for realistic telemetry
        for n in self.nodes:
            if n["status"] == "Available":
                jitter = random.uniform(-1.5, 1.5)
                n["cpu_usage_pct"] = max(5.0, min(80.0, round(n["cpu_usage_pct"] + jitter, 1)))
                if "real_world_devices" in n:
                    inv = n["real_world_devices"]["solar_inverter"]
                    inv["dc_voltage_v"] = round(inv["dc_voltage_v"] + random.uniform(-0.5, 0.5), 1)
            elif n["status"] == "Busy":
                n["cpu_usage_pct"] = round(random.uniform(85.0, 93.0), 1)
            elif n["status"] == "Offline":
                n["cpu_usage_pct"] = 0.0
                n["available_memory_gb"] = 0.0
        return self.nodes

    def get_node(self, node_id: str) -> Optional[Dict[str, Any]]:
        for n in self.nodes:
            if n["node_id"] == node_id:
                return n
        return None

    def add_node(self, node_data: Dict[str, Any]) -> Dict[str, Any]:
        node_id = node_data.get("node_id") or f"HOME{len(self.nodes)+1:03d}"
        device_type = node_data.get("device_type", "Edge Mini-PC")
        solar_kw = float(node_data.get("solar_capacity_kw", 4.0))
        battery_kwh = float(node_data.get("battery_storage_kwh", 5.0))

        new_node = {
            "node_id": node_id,
            "home_name": node_data.get("home_name", f"Home {node_id}"),
            "owner_name": node_data.get("owner_name", "New Participant"),
            "location": node_data.get("location", "Regional Grid Zone"),
            "device_type": device_type,
            "cpu_capacity_pct": float(node_data.get("cpu_capacity_pct", 75.0)),
            "cpu_usage_pct": 15.0,
            "total_memory_gb": float(node_data.get("total_memory_gb", 16.0)),
            "available_memory_gb": float(node_data.get("available_memory_gb", 12.0)),
            "computing_power_kw": float(node_data.get("computing_power_kw", 0.15)),
            "solar_capacity_kw": solar_kw,
            "battery_storage_kwh": battery_kwh,
            "status": "Available",
            "ip_address": f"192.168.1.{100 + len(self.nodes) + 1}",
            "reputation_score": 100.0,
            "total_tasks_completed": 0,
            "green_points": 50,
            "real_world_devices": {
                "solar_inverter": {
                    "name": f"Smart Grid Photovoltaic Array ({solar_kw} kW Peak)",
                    "dc_voltage_v": 380.0,
                    "dc_current_a": round(solar_kw * 2.5, 1),
                    "ac_output_kw": round(solar_kw * 0.94, 2),
                    "efficiency_pct": 98.0,
                    "inverter_temp_c": 38.5,
                    "status": "Grid-Tied Active"
                },
                "battery_storage": {
                    "name": f"Home Energy Storage Pack ({battery_kwh} kWh)",
                    "soc_pct": 80.0,
                    "capacity_kwh": battery_kwh,
                    "current_flow_kw": +1.5,
                    "cell_health_pct": 100.0,
                    "temperature_c": 24.0,
                    "operating_mode": "Clean Self-Powered"
                },
                "ev_charger": {
                    "name": "Smart Level 2 EV Wallbox",
                    "connected_vehicle": "Residential EV (Connected)",
                    "ev_battery_soc_pct": 70.0,
                    "charging_power_kw": 3.8,
                    "smart_profile": "Solar Priority Charge"
                },
                "compute_appliance": {
                    "name": device_type,
                    "cpu_cores": 8,
                    "clock_ghz": 2.8,
                    "cpu_temperature_c": 42.0,
                    "fan_rpm": 2100,
                    "tdp_watts": 45
                },
                "hvac_heat_pump": {
                    "name": "EcoSmart Heat Pump System",
                    "indoor_temp_c": 22.0,
                    "target_temp_c": 22.0,
                    "power_draw_kw": 0.60,
                    "thermal_inertia": "Medium"
                }
            }
        }
        self.nodes.append(new_node)
        self.log_gossip(node_id, "BROADCAST", "NODE_JOIN", f"Smart home node {node_id} ({device_type}) connected with {solar_kw}kW Solar & {battery_kwh}kWh Battery")
        return new_node

    def control_device(self, node_id: str, device_type: str, settings: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Interactively controls smart appliances and energy devices in a smart home node.
        """
        node = self.get_node(node_id)
        if not node or "real_world_devices" not in node:
            return None
        
        devices = node["real_world_devices"]
        if device_type not in devices:
            return None
        
        dev = devices[device_type]
        for key, value in settings.items():
            dev[key] = value

        # Dynamic electrical and computing feedback loops
        if device_type == "ev_charger":
            profile = dev.get("smart_profile", "")
            if "Solar" in profile:
                dev["charging_power_kw"] = round(min(dev.get("charging_power_kw", 4.0), node.get("solar_capacity_kw", 4.0) * 0.8), 2)
            elif "Fast Charge" in profile:
                dev["charging_power_kw"] = 9.6
            elif "V2G" in profile or "V2H" in profile:
                dev["charging_power_kw"] = -3.2  # V2H vehicle-to-home discharge
            elif "Off-Peak" in profile:
                dev["charging_power_kw"] = 1.4

        elif device_type == "battery_storage":
            mode = dev.get("operating_mode", "")
            if "Clean Compute" in mode:
                dev["current_flow_kw"] = -0.8
            elif "Self-Powered" in mode:
                dev["current_flow_kw"] = +1.5
            elif "Storm Backup" in mode:
                dev["current_flow_kw"] = +3.3

        elif device_type == "compute_appliance":
            mode = dev.get("mode", "")
            if "Eco-Green" in mode:
                dev["clock_ghz"] = 1.8
                dev["tdp_watts"] = 35
                dev["cpu_temperature_c"] = 41.0
                node["computing_power_kw"] = 0.08
            elif "Turbo Max" in mode:
                dev["clock_ghz"] = 4.8
                dev["tdp_watts"] = 105
                dev["cpu_temperature_c"] = 68.0
                node["computing_power_kw"] = 0.25
            elif "Balanced" in mode:
                dev["clock_ghz"] = 3.2
                dev["tdp_watts"] = 65
                dev["cpu_temperature_c"] = 52.0
                node["computing_power_kw"] = 0.15

        elif device_type == "hvac_heat_pump":
            target = float(dev.get("target_temp_c", 22.0))
            diff = abs(target - float(dev.get("indoor_temp_c", 22.0)))
            dev["power_draw_kw"] = round(0.4 + diff * 0.25, 2)

        self.log_gossip(
            sender=node_id,
            recipient="BROADCAST",
            event_type="DEVICE_CONTROL",
            message=f"Device '{dev.get('name', device_type)}' reconfigured: {', '.join([f'{k}={v}' for k, v in settings.items()])}"
        )
        return dev

    def update_node_status(self, node_id: str, new_status: str) -> Optional[Dict[str, Any]]:
        for n in self.nodes:
            if n["node_id"] == node_id:
                old_status = n["status"]
                n["status"] = new_status
                if new_status == "Offline":
                    n["cpu_usage_pct"] = 0.0
                elif new_status == "Available" and old_status == "Offline":
                    n["cpu_usage_pct"] = 20.0
                    n["available_memory_gb"] = n["total_memory_gb"] * 0.7
                self.log_gossip(node_id, "BROADCAST", "STATUS_CHANGE", f"Node {node_id} status changed: {old_status} -> {new_status}")
                return n
        return None

    def reward_node(self, node_id: str, points: int):
        for n in self.nodes:
            if n["node_id"] == node_id:
                n["green_points"] += points
                n["total_tasks_completed"] += 1
                return n["green_points"]
        return None

    def log_gossip(self, sender: str, recipient: str, event_type: str, message: str):
        entry = {
            "timestamp": datetime.datetime.now().strftime("%H:%M:%S"),
            "sender": sender,
            "recipient": recipient,
            "event_type": event_type,
            "message": message
        }
        self.p2p_gossip_log.insert(0, entry)
        if len(self.p2p_gossip_log) > 50:
            self.p2p_gossip_log.pop()

    def get_gossip_logs(self) -> List[Dict[str, Any]]:
        return self.p2p_gossip_log


_node_simulator = NodeSimulator()


def get_node_simulator() -> NodeSimulator:
    return _node_simulator
