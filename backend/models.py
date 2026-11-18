import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    hashed_password = Column(String(200), nullable=False)
    role = Column(String(30), default="Home Owner") # "Administrator" or "Home Owner"
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class SmartHome(Base):
    __tablename__ = "smart_homes"

    id = Column(Integer, primary_key=True, index=True)
    node_id = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    owner_name = Column(String(100), nullable=False)
    location = Column(String(100), default="Regional Grid Zone")
    solar_capacity_kw = Column(Float, default=4.0)
    battery_kwh = Column(Float, default=5.0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class ComputingNode(Base):
    __tablename__ = "computing_nodes"

    id = Column(Integer, primary_key=True, index=True)
    node_id = Column(String(50), unique=True, index=True, nullable=False)
    device_type = Column(String(100), default="Edge Mini-PC")
    cpu_capacity_pct = Column(Float, default=80.0)
    cpu_usage_pct = Column(Float, default=20.0)
    total_memory_gb = Column(Float, default=8.0)
    available_memory_gb = Column(Float, default=4.0)
    computing_power_kw = Column(Float, default=0.15)
    status = Column(String(30), default="Available") # "Available", "Busy", "Offline"
    reputation_score = Column(Float, default=98.0)
    green_points = Column(Integer, default=100)
    total_tasks_completed = Column(Integer, default=0)
    last_heartbeat = Column(DateTime, default=datetime.datetime.utcnow)


class ComputingTask(Base):
    __tablename__ = "computing_tasks"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(150), nullable=False)
    task_type = Column(String(50), nullable=False) # "AI Image Processing", "Video Rendering", "Data Analysis", "AI Model Inference", "File Compression"
    description = Column(Text, default="")
    priority = Column(String(20), default="Medium") # "Low", "Medium", "High"
    energy_kwh = Column(Float, default=0.05)
    duration_mins = Column(Integer, default=15)
    required_memory_gb = Column(Float, default=2.0)
    deadline = Column(String(50), nullable=True)
    allow_postponement = Column(Boolean, default=True)
    status = Column(String(30), default="Pending") # "Pending", "Scheduled", "Running", "Completed", "Failed", "Cancelled"
    assigned_node_id = Column(String(50), nullable=True)
    scheduled_time = Column(String(50), nullable=True)
    scheduled_hour = Column(Integer, nullable=True)
    scheduling_score = Column(Float, nullable=True)
    score_breakdown_json = Column(Text, nullable=True)
    allocation_reason = Column(Text, nullable=True)
    output_data_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)


class EnergyForecast(Base):
    __tablename__ = "energy_forecasts"

    id = Column(Integer, primary_key=True, index=True)
    hour = Column(Integer, nullable=False)
    time_label = Column(String(30), nullable=False)
    solar_pct = Column(Float, default=0.0)
    wind_pct = Column(Float, default=0.0)
    total_renewable_pct = Column(Float, default=0.0)
    carbon_intensity = Column(Float, default=300.0)
    recorded_at = Column(DateTime, default=datetime.datetime.utcnow)


class SchedulingResult(Base):
    __tablename__ = "scheduling_results"

    id = Column(Integer, primary_key=True, index=True)
    run_timestamp = Column(String(50), nullable=False)
    tasks_evaluated = Column(Integer, default=0)
    allocated_count = Column(Integer, default=0)
    summary_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class TaskExecutionLog(Base):
    __tablename__ = "task_execution_logs"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(String(50), nullable=False)
    node_id = Column(String(50), nullable=False)
    operation = Column(String(100), nullable=False)
    duration_sec = Column(Float, default=0.0)
    cpu_cycles = Column(Float, default=0.0)
    energy_kwh = Column(Float, default=0.0)
    avoided_co2_kg = Column(Float, default=0.0)
    status = Column(String(30), default="Success")
    message = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class BlockchainTransaction(Base):
    __tablename__ = "blockchain_transactions"

    id = Column(Integer, primary_key=True, index=True)
    tx_hash = Column(String(80), unique=True, index=True, nullable=False)
    block_number = Column(Integer, nullable=False)
    timestamp = Column(String(50), nullable=False)
    from_address = Column(String(60), nullable=False)
    to_address = Column(String(60), nullable=False)
    action = Column(String(50), nullable=False)
    method_signature = Column(String(120), nullable=False)
    target_id = Column(String(50), nullable=False)
    gas_used = Column(Integer, default=50000)
    status = Column(String(30), default="Confirmed")


class GreenReward(Base):
    __tablename__ = "green_rewards"

    id = Column(Integer, primary_key=True, index=True)
    node_id = Column(String(50), nullable=False)
    points = Column(Integer, nullable=False)
    reason = Column(String(150), nullable=False)
    task_id = Column(String(50), nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(40), default="System") # "Task", "Scheduler", "Node", "Blockchain", "Energy", "Auth"
    title = Column(String(120), nullable=False)
    description = Column(Text, nullable=False)
    severity = Column(String(20), default="info") # "info", "success", "warning", "error"
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
