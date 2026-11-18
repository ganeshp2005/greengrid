import hashlib
import time
import datetime
from typing import List, Dict, Any, Optional

CONTRACT_ADDRESS = "0x71C8F4e9A8D7E8b15d2aE664972C19c2C3d0a9bF"
CHAIN_ID = 31337
NETWORK_NAME = "GreenGrid Local EVM (Chain ID 31337)"


class BlockchainLedger:
    def __init__(self):
        self.contract_address = CONTRACT_ADDRESS
        self.chain_id = CHAIN_ID
        self.network_name = NETWORK_NAME
        self.current_block = 1042
        self.total_gas_used = 1845210
        self.transactions: List[Dict[str, Any]] = []
        self._seed_initial_transactions()

    def _generate_tx_hash(self, action: str, entity_id: str) -> str:
        raw = f"{action}:{entity_id}:{time.time()}:{self.current_block}"
        return "0x" + hashlib.sha256(raw.encode()).hexdigest()

    def _seed_initial_transactions(self):
        # Genesis and initial node registrations
        seeds = [
            ("CONTRACT_DEPLOY", "0x0000000000000000000000000000000000000000", "Contract Deployment (GreenGrid.sol)", 1000, 1820450),
            ("registerNode", "HOME001", "registerNode('HOME001', 150)", 1001, 84200),
            ("registerNode", "HOME002", "registerNode('HOME002', 120)", 1002, 84200),
            ("registerNode", "HOME003", "registerNode('HOME003', 200)", 1003, 84200),
            ("registerNode", "HOME004", "registerNode('HOME004', 80)", 1004, 84200),
            ("submitTask", "TASK-INIT-01", "submitTask('TASK-INIT-01', 'AI Image Processing', 15)", 1020, 62100),
            ("acceptTask", "TASK-INIT-01", "acceptTask('TASK-INIT-01', 'HOME001', 12, 98)", 1021, 54000),
            ("completeTask", "TASK-INIT-01", "completeTask('TASK-INIT-01', 0x9f...4a, 25)", 1025, 71500),
        ]
        
        base_time = datetime.datetime.now() - datetime.timedelta(hours=2)
        for i, (action, target, method, blk, gas) in enumerate(seeds):
            tx_time = base_time + datetime.timedelta(minutes=i * 12)
            tx = {
                "tx_hash": self._generate_tx_hash(action, target),
                "block_number": blk,
                "timestamp": tx_time.strftime("%Y-%m-%d %H:%M:%S"),
                "from_address": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
                "to_address": self.contract_address,
                "action": action,
                "method_signature": method,
                "target_id": target,
                "gas_used": gas,
                "status": "Confirmed (Success)",
                "events_emitted": [f"{action}Executed(target='{target}')"]
            }
            self.transactions.insert(0, tx)

    def record_node_registration(self, node_id: str, power_watts: int) -> Dict[str, Any]:
        self.current_block += 1
        gas = 84500
        self.total_gas_used += gas
        tx_hash = self._generate_tx_hash("registerNode", node_id)
        
        tx = {
            "tx_hash": tx_hash,
            "block_number": self.current_block,
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "from_address": "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
            "to_address": self.contract_address,
            "action": "registerNode",
            "method_signature": f"registerNode('{node_id}', {power_watts})",
            "target_id": node_id,
            "gas_used": gas,
            "status": "Confirmed (Success)",
            "events_emitted": [f"NodeRegistered(nodeId='{node_id}', powerWatts={power_watts})"]
        }
        self.transactions.insert(0, tx)
        return tx

    def record_task_submission(self, task_id: str, task_type: str, duration_mins: int) -> Dict[str, Any]:
        self.current_block += 1
        gas = 62400
        self.total_gas_used += gas
        tx_hash = self._generate_tx_hash("submitTask", task_id)
        
        tx = {
            "tx_hash": tx_hash,
            "block_number": self.current_block,
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "from_address": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
            "to_address": self.contract_address,
            "action": "submitTask",
            "method_signature": f"submitTask('{task_id}', '{task_type}', {duration_mins})",
            "target_id": task_id,
            "gas_used": gas,
            "status": "Confirmed (Success)",
            "events_emitted": [f"TaskSubmitted(taskId='{task_id}', type='{task_type}')"]
        }
        self.transactions.insert(0, tx)
        return tx

    def record_task_allocation(self, task_id: str, node_id: str, hour: int, renewable_pct: float) -> Dict[str, Any]:
        self.current_block += 1
        gas = 53800
        self.total_gas_used += gas
        tx_hash = self._generate_tx_hash("acceptTask", task_id)
        
        tx = {
            "tx_hash": tx_hash,
            "block_number": self.current_block,
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "from_address": "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
            "to_address": self.contract_address,
            "action": "acceptTask",
            "method_signature": f"acceptTask('{task_id}', '{node_id}', {hour}, {int(renewable_pct)})",
            "target_id": task_id,
            "gas_used": gas,
            "status": "Confirmed (Success)",
            "events_emitted": [f"TaskAssigned(taskId='{task_id}', nodeId='{node_id}', hour={hour})"]
        }
        self.transactions.insert(0, tx)
        return tx

    def record_task_completion(self, task_id: str, node_id: str, reward_points: int) -> Dict[str, Any]:
        self.current_block += 1
        gas = 72100
        self.total_gas_used += gas
        tx_hash = self._generate_tx_hash("completeTask", task_id)
        output_hash = "0x" + hashlib.sha256(f"{task_id}:{node_id}:{time.time()}".encode()).hexdigest()
        
        tx = {
            "tx_hash": tx_hash,
            "block_number": self.current_block,
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "from_address": "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
            "to_address": self.contract_address,
            "action": "completeTask",
            "method_signature": f"completeTask('{task_id}', {output_hash[:10]}..., {reward_points})",
            "target_id": task_id,
            "gas_used": gas,
            "status": "Confirmed (Success)",
            "events_emitted": [
                f"TaskCompleted(taskId='{task_id}', nodeId='{node_id}', hash='{output_hash[:12]}...')",
                f"RewardDistributed(nodeId='{node_id}', points={reward_points})"
            ]
        }
        self.transactions.insert(0, tx)
        return tx

    def get_status(self) -> Dict[str, Any]:
        return {
            "network_name": self.network_name,
            "chain_id": self.chain_id,
            "contract_address": self.contract_address,
            "current_block": self.current_block,
            "total_transactions": len(self.transactions),
            "total_gas_consumed": self.total_gas_used,
            "is_connected": True,
            "consensus": "Proof of Authority / Local Devnet",
            "gas_price_gwei": 1.2
        }

    def get_recent_transactions(self, limit: int = 25) -> List[Dict[str, Any]]:
        return self.transactions[:limit]


_blockchain_ledger = BlockchainLedger()


def get_blockchain_ledger() -> BlockchainLedger:
    return _blockchain_ledger
