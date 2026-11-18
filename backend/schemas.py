from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr


# Auth schemas
class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    confirm_password: Optional[str] = None
    role: Optional[str] = "Home Owner"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: Dict[str, Any]


# Node schemas
class NodeCreate(BaseModel):
    home_name: str
    owner_name: str
    location: Optional[str] = "Regional Grid Zone"
    device_type: Optional[str] = "Edge Mini-PC"
    cpu_capacity_pct: Optional[float] = 75.0
    total_memory_gb: Optional[float] = 16.0
    available_memory_gb: Optional[float] = 8.0
    computing_power_kw: Optional[float] = 0.15
    solar_capacity_kw: Optional[float] = 4.0
    battery_storage_kwh: Optional[float] = 5.0


class NodeStatusUpdate(BaseModel):
    status: str # "Available", "Busy", "Offline"


# Task schemas
class TaskCreate(BaseModel):
    name: str
    task_type: str # "AI Image Processing", "Video Rendering", "Data Analysis", "AI Model Inference", "File Compression"
    description: Optional[str] = ""
    priority: Optional[str] = "Medium" # "Low", "Medium", "High"
    energy_kwh: Optional[float] = 0.05
    duration_mins: Optional[int] = 15
    required_memory_gb: Optional[float] = 2.0
    deadline: Optional[str] = None
    allow_postponement: Optional[bool] = True


class TaskUpdate(BaseModel):
    name: Optional[str] = None
    priority: Optional[str] = None
    deadline: Optional[str] = None
    allow_postponement: Optional[bool] = None
    status: Optional[str] = None


class SchedulerRunRequest(BaseModel):
    w1_renewable: Optional[float] = 0.45
    w2_carbon: Optional[float] = 0.25
    w3_urgency: Optional[float] = 0.15
    w4_node_util: Optional[float] = 0.15


class TaskExecuteRequest(BaseModel):
    operation: Optional[str] = "edge_detection"


class DeviceControlRequest(BaseModel):
    device_type: str
    settings: Dict[str, Any]
    custom_input: Optional[str] = None
