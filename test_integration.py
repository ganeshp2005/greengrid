import os
import sys
import json
from fastapi.testclient import TestClient

# Ensure root in path
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend.main import app

client = TestClient(app)

def run_tests():
    print("========================================")
    print("STARTING GREENGRID INTEGRATION TEST SUITE")
    print("========================================")

    # 1. Test Admin Login
    print("\n[1] Testing Authentication...")
    res = client.post("/api/auth/login", json={
        "email": "admin@greengrid.io",
        "password": "GreenGrid2025!"
    })
    assert res.status_code == 200, f"Login failed: {res.text}"
    token = res.json()["access_token"]
    user = res.json()["user"]
    print(f" -> Admin logged in successfully: {user['full_name']} (Role: {user['role']})")

    # 2. Test Get Me with Token
    headers = {"Authorization": f"Bearer {token}"}
    res = client.get("/api/auth/me", headers=headers)
    assert res.status_code == 200
    print(f" -> /api/auth/me verified: {res.json()['email']}")

    # 3. Test Smart Home Nodes
    print("\n[2] Testing Smart Home Nodes...")
    res = client.get("/api/nodes")
    assert res.status_code == 200
    nodes = res.json()
    assert len(nodes) >= 4, f"Expected 4+ nodes, got {len(nodes)}"
    print(f" -> Loaded {len(nodes)} nodes: {[n['node_id'] for n in nodes]}")

    # 4. Test Node Status Toggle
    res = client.patch("/api/nodes/HOME001/status", json={"status": "Available"})
    assert res.status_code == 200
    print(f" -> Node HOME001 status verified as: {res.json()['status']}")

    # 5. Test Renewable Energy
    print("\n[3] Testing Renewable Energy Data...")
    res = client.get("/api/energy/current")
    assert res.status_code == 200
    curr_energy = res.json()
    print(f" -> Current Renewable: {curr_energy['total_renewable_pct']}% | Carbon: {curr_energy['carbon_intensity']} g/kWh")

    res = client.get("/api/energy/forecast?hours=24")
    assert res.status_code == 200
    forecast = res.json()
    assert len(forecast) == 24
    print(f" -> Forecast received: 24 hourly windows")

    # 6. Test Task Submission
    print("\n[4] Testing Task Submission...")
    res = client.post("/api/tasks", json={
        "name": "Integration Test Convolutional Filter",
        "task_type": "AI Image Processing",
        "description": "Verification of autonomous scheduling and execution.",
        "priority": "High",
        "energy_kwh": 0.05,
        "duration_mins": 10,
        "required_memory_gb": 2.0,
        "allow_postponement": True
    })
    assert res.status_code == 200
    task_created = res.json()["task"]
    created_id = task_created["task_id"]
    print(f" -> Task created: {task_created['name']} (ID: {created_id})")

    # 7. Test Intelligent Scheduler Execution
    print("\n[5] Testing Intelligent Scheduler Execution...")
    res = client.post("/api/scheduler/run", json={
        "w1_renewable": 0.50,
        "w2_carbon": 0.25,
        "w3_urgency": 0.15,
        "w4_node_util": 0.10
    })
    assert res.status_code == 200
    sched_summary = res.json()
    print(f" -> Scheduler Evaluated: {sched_summary['tasks_evaluated']} tasks | Allocated: {sched_summary['allocated_count']}")
    
    # 8. Test REAL Actual Computing Task Execution (Pillow / NumPy)
    print("\n[6] Testing Real Actual Task Execution on Smart-Home Node...")
    res = client.post(f"/api/tasks/{created_id}/execute", json={
        "operation": "edge_detection"
    })
    assert res.status_code == 200
    exec_data = res.json()
    assert exec_data["success"] is True
    assert exec_data["points_awarded"] > 0
    print(f" -> Real Task Execution Succeeded on {exec_data['assigned_node_id']}!")
    print(f" -> Avoided Carbon: {exec_data['execution_result']['carbon_analytics']['avoided_carbon_kg']} kg CO2e")
    print(f" -> Points Awarded: {exec_data['points_awarded']} pts")
    print(f" -> Output Image Path: {exec_data['execution_result']['output_image_url']}")

    # 9. Test Blockchain Explorer
    print("\n[7] Testing Blockchain Explorer...")
    res = client.get("/api/blockchain/status")
    assert res.status_code == 200
    bc_status = res.json()
    print(f" -> Network: {bc_status['network_name']} | Block: #{bc_status['current_block']}")

    res = client.get("/api/blockchain/transactions?limit=5")
    assert res.status_code == 200
    txs = res.json()
    print(f" -> Latest Tx Hash: {txs[0]['tx_hash']} (Method: {txs[0]['method_signature']})")

    # 10. Test Analytics & Green Rewards
    print("\n[8] Testing Carbon Analytics & Rewards...")
    res = client.get("/api/analytics/carbon")
    assert res.status_code == 200
    carb = res.json()
    print(f" -> Net Carbon Avoided: {carb['net_avoided_emissions_kg_co2e']} kg CO2e ({carb['reduction_percentage']}% reduction)")

    res = client.get("/api/rewards/leaderboard")
    assert res.status_code == 200
    leaders = res.json()
    print(f" -> Leaderboard #1: {leaders[0]['home_name']} with {leaders[0]['green_points']} pts")

    print("\n========================================")
    print("ALL 10 GREENGRID INTEGRATION TESTS PASSED!")
    print("========================================")

if __name__ == "__main__":
    run_tests()
