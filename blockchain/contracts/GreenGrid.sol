// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title GreenGrid
 * @dev Decentralized Renewable Energy-Aware Smart Home Computing Scheduler Contract
 * Records task lifecycle, smart-home node participation, and green reward distributions.
 */
contract GreenGrid {
    address public admin;

    struct SmartHomeNode {
        string nodeId;
        address ownerAddress;
        uint256 computingPowerWatts;
        uint256 totalTasksCompleted;
        uint256 greenPointsEarned;
        bool isActive;
        uint256 registeredAt;
    }

    enum TaskStatus { Pending, Scheduled, Running, Completed, Cancelled, Failed }

    struct ComputeTask {
        string taskId;
        string taskType;
        string allocatedNodeId;
        uint256 estimatedDurationMins;
        uint256 scheduledHour;
        uint256 renewablePctAtExec;
        uint256 rewardPoints;
        TaskStatus status;
        bytes32 outputHash;
        uint256 createdAt;
        uint256 completedAt;
    }

    // Storage mappings
    mapping(string => SmartHomeNode) public nodes;
    mapping(string => ComputeTask) public tasks;
    string[] public registeredNodeIds;
    string[] public allTaskIds;

    // Events
    event NodeRegistered(string indexed nodeId, address indexed owner, uint256 powerWatts);
    event TaskSubmitted(string indexed taskId, string taskType);
    event TaskAssigned(string indexed taskId, string indexed nodeId, uint256 scheduledHour, uint256 renewablePct);
    event TaskCompleted(string indexed taskId, string indexed nodeId, bytes32 outputHash, uint256 rewardPoints);
    event RewardDistributed(string indexed nodeId, uint256 points, uint256 newTotal);

    modifier onlyAdmin() {
        require(msg.sender == admin, "GreenGrid: caller is not the admin");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function registerNode(string memory _nodeId, uint256 _powerWatts) public {
        require(!nodes[_nodeId].isActive, "GreenGrid: Node already registered");
        nodes[_nodeId] = SmartHomeNode({
            nodeId: _nodeId,
            ownerAddress: msg.sender,
            computingPowerWatts: _powerWatts,
            totalTasksCompleted: 0,
            greenPointsEarned: 50, // Welcome points
            isActive: true,
            registeredAt: block.timestamp
        });
        registeredNodeIds.push(_nodeId);
        emit NodeRegistered(_nodeId, msg.sender, _powerWatts);
    }

    function submitTask(string memory _taskId, string memory _taskType, uint256 _durationMins) public {
        require(tasks[_taskId].createdAt == 0, "GreenGrid: Task ID already exists");
        tasks[_taskId] = ComputeTask({
            taskId: _taskId,
            taskType: _taskType,
            allocatedNodeId: "",
            estimatedDurationMins: _durationMins,
            scheduledHour: 0,
            renewablePctAtExec: 0,
            rewardPoints: 0,
            status: TaskStatus.Pending,
            outputHash: bytes32(0),
            createdAt: block.timestamp,
            completedAt: 0
        });
        allTaskIds.push(_taskId);
        emit TaskSubmitted(_taskId, _taskType);
    }

    function acceptTask(string memory _taskId, string memory _nodeId, uint256 _scheduledHour, uint256 _renewablePct) public {
        require(tasks[_taskId].createdAt > 0, "GreenGrid: Task not found");
        require(nodes[_nodeId].isActive, "GreenGrid: Node not active");
        
        tasks[_taskId].allocatedNodeId = _nodeId;
        tasks[_taskId].scheduledHour = _scheduledHour;
        tasks[_taskId].renewablePctAtExec = _renewablePct;
        tasks[_taskId].status = TaskStatus.Scheduled;

        emit TaskAssigned(_taskId, _nodeId, _scheduledHour, _renewablePct);
    }

    function completeTask(string memory _taskId, bytes32 _outputHash, uint256 _pointsEarned) public {
        require(tasks[_taskId].createdAt > 0, "GreenGrid: Task not found");
        ComputeTask storage task = tasks[_taskId];
        task.status = TaskStatus.Completed;
        task.outputHash = _outputHash;
        task.rewardPoints = _pointsEarned;
        task.completedAt = block.timestamp;

        string memory nodeId = task.allocatedNodeId;
        if (bytes(nodeId).length > 0 && nodes[nodeId].isActive) {
            nodes[nodeId].totalTasksCompleted += 1;
            nodes[nodeId].greenPointsEarned += _pointsEarned;
            emit RewardDistributed(nodeId, _pointsEarned, nodes[nodeId].greenPointsEarned);
        }

        emit TaskCompleted(_taskId, nodeId, _outputHash, _pointsEarned);
    }

    function getTaskDetails(string memory _taskId) public view returns (
        string memory taskId,
        string memory taskType,
        string memory allocatedNodeId,
        TaskStatus status,
        uint256 rewardPoints,
        bytes32 outputHash
    ) {
        ComputeTask memory t = tasks[_taskId];
        return (t.taskId, t.taskType, t.allocatedNodeId, t.status, t.rewardPoints, t.outputHash);
    }
}
