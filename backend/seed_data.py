import datetime
import json
from sqlalchemy.orm import Session
from .database import engine, Base, SessionLocal
from .models import User, SmartHome, ComputingNode, ComputingTask, ActivityLog, GreenReward, BlockchainTransaction
from .auth import get_password_hash
from nodes.node_simulator import DEFAULT_SMART_HOMES


def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # 1. Seed Users
        if db.query(User).count() == 0:
            admin_user = User(
                full_name="Dr. Elena Rostova (Admin)",
                email="admin@greengrid.io",
                hashed_password=get_password_hash("GreenGrid2025!"),
                role="Administrator"
            )
            homeowner_user = User(
                full_name="Marcus Vance (Home Owner)",
                email="homeowner@greengrid.io",
                hashed_password=get_password_hash("HomeOwner2025!"),
                role="Home Owner"
            )
            db.add(admin_user)
            db.add(homeowner_user)
            db.commit()

        # 2. Seed Smart Homes & Nodes
        if db.query(SmartHome).count() == 0:
            for item in DEFAULT_SMART_HOMES:
                sh = SmartHome(
                    node_id=item["node_id"],
                    name=item["home_name"],
                    owner_name=item["owner_name"],
                    location=item["location"],
                    solar_capacity_kw=item["solar_capacity_kw"],
                    battery_kwh=item["battery_storage_kwh"],
                )
                node = ComputingNode(
                    node_id=item["node_id"],
                    device_type=item["device_type"],
                    cpu_capacity_pct=item["cpu_capacity_pct"],
                    cpu_usage_pct=item["cpu_usage_pct"],
                    total_memory_gb=item["total_memory_gb"],
                    available_memory_gb=item["available_memory_gb"],
                    computing_power_kw=item["computing_power_kw"],
                    status=item["status"],
                    reputation_score=item["reputation_score"],
                    green_points=item["green_points"],
                    total_tasks_completed=item["total_tasks_completed"],
                )
                db.add(sh)
                db.add(node)
            db.commit()

        # 3. Seed Sample Computing Tasks
        if db.query(ComputingTask).count() == 0:
            tasks_data = [
                {
                    "task_id": "TASK-2025-01",
                    "name": "Rooftop Solar AI Satellite Defect Inspection",
                    "task_type": "AI Image Processing",
                    "description": "High-resolution edge detection and micro-crack detection across 48 residential solar arrays.",
                    "priority": "High",
                    "energy_kwh": 0.08,
                    "duration_mins": 12,
                    "required_memory_gb": 4.0,
                    "deadline": (datetime.datetime.now() + datetime.timedelta(hours=6)).isoformat(),
                    "allow_postponement": True,
                    "status": "Pending",
                },
                {
                    "task_id": "TASK-2025-02",
                    "name": "Micro-Grid Local Load Flow Optimization",
                    "task_type": "Data Analysis",
                    "description": "Non-linear regression analysis of neighborhood transformer temperature and voltage stability.",
                    "priority": "Medium",
                    "energy_kwh": 0.04,
                    "duration_mins": 8,
                    "required_memory_gb": 2.0,
                    "deadline": (datetime.datetime.now() + datetime.timedelta(hours=14)).isoformat(),
                    "allow_postponement": True,
                    "status": "Pending",
                },
                {
                    "task_id": "TASK-2025-03",
                    "name": "3D Blender Render: Zero-Emission Community Hub",
                    "task_type": "Video Rendering",
                    "description": "Ray-traced architectural rendering of municipal battery storage facility.",
                    "priority": "Low",
                    "energy_kwh": 0.25,
                    "duration_mins": 45,
                    "required_memory_gb": 8.0,
                    "deadline": (datetime.datetime.now() + datetime.timedelta(hours=18)).isoformat(),
                    "allow_postponement": True,
                    "status": "Pending",
                },
                {
                    "task_id": "TASK-2025-04",
                    "name": "Smart Thermostat Climate Prediction Weights",
                    "task_type": "AI Model Inference",
                    "description": "Batch forward inference on 10,000 smart thermostat time-series samples.",
                    "priority": "Medium",
                    "energy_kwh": 0.06,
                    "duration_mins": 10,
                    "required_memory_gb": 3.0,
                    "deadline": (datetime.datetime.now() + datetime.timedelta(hours=8)).isoformat(),
                    "allow_postponement": False,
                    "status": "Pending",
                },
                {
                    "task_id": "TASK-2025-05",
                    "name": "Smart Meter Telemetry Archive Lossless Compression",
                    "task_type": "File Compression",
                    "description": "Brotli/Zstandard compression of 1.2 GB of daily power quality telemetry logs.",
                    "priority": "Low",
                    "energy_kwh": 0.03,
                    "duration_mins": 5,
                    "required_memory_gb": 2.0,
                    "deadline": (datetime.datetime.now() + datetime.timedelta(hours=22)).isoformat(),
                    "allow_postponement": True,
                    "status": "Pending",
                },
                {
                    "task_id": "TASK-2025-00",
                    "name": "Historical Grid Frequency Fast Fourier Transform",
                    "task_type": "Data Analysis",
                    "description": "Harmonic distortion analysis executed during peak solar window at 12:00 PM.",
                    "priority": "High",
                    "energy_kwh": 0.12,
                    "duration_mins": 15,
                    "required_memory_gb": 4.0,
                    "deadline": (datetime.datetime.now() - datetime.timedelta(hours=2)).isoformat(),
                    "allow_postponement": True,
                    "status": "Completed",
                    "assigned_node_id": "HOME001",
                    "scheduled_time": "12:00 PM",
                    "scheduled_hour": 12,
                    "scheduling_score": 94.5,
                    "score_breakdown_json": json.dumps({"renewable_score": 98.0, "carbon_penalty": 15.0, "urgency_penalty": 12.0, "node_util_penalty": 18.0}),
                    "allocation_reason": "Immediate execution (12:00 PM) - Grid has 98% clean renewable energy",
                    "output_data_json": json.dumps({
                        "operation": "Smart-Grid Telemetry Modeling",
                        "records_processed": 15000,
                        "actual_execution_time_sec": 0.84,
                        "avoided_co2_kg": 0.0354
                    }),
                    "completed_at": datetime.datetime.utcnow() - datetime.timedelta(hours=1)
                }
            ]
            for t in tasks_data:
                ct = ComputingTask(**t)
                db.add(ct)
            db.commit()

        # 4. Seed Initial Activity Logs
        if db.query(ActivityLog).count() == 0:
            logs = [
                ("System", "GreenGrid Node Cluster Online", "Initial 4 smart-home computing nodes connected to decentralized scheduler.", "success"),
                ("Energy", "Solar Peak Generation Window Detected", "Current renewable availability exceeded 90% across Zone 4.", "info"),
                ("Scheduler", "Autonomous Optimization Initialized", "Dynamic carbon intensity balancing weights active.", "info"),
                ("Blockchain", "Genesis Contract Linked", "Smart contract 0x71C8F4... linked with Hardhat EVM local network.", "success"),
                ("Task", "TASK-2025-00 Execution Succeeded", "Home A (HOME001) completed Fast Fourier Transform; 35.4g CO2 avoided.", "success"),
            ]
            for cat, title, desc, sev in logs:
                al = ActivityLog(category=cat, title=title, description=desc, severity=sev)
                db.add(al)
            db.commit()

        # 5. Seed Initial Green Rewards
        if db.query(GreenReward).count() == 0:
            rewards = [
                ("HOME001", 50, "Node registration & initial staking", None),
                ("HOME001", 25, "Completed TASK-2025-00 during peak solar window (+98% renewable)", "TASK-2025-00"),
                ("HOME002", 50, "Node registration & initial staking", None),
                ("HOME003", 50, "Node registration & initial staking", None),
                ("HOME004", 50, "Node registration & initial staking", None),
            ]
            for nid, pts, reas, tid in rewards:
                gr = GreenReward(node_id=nid, points=pts, reason=reas, task_id=tid)
                db.add(gr)
            db.commit()

    finally:
        db.close()
