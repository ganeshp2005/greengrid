const BASE_URL = '';

export const getAuthToken = () => localStorage.getItem('greengrid_token');
export const setAuthToken = (token) => localStorage.setItem('greengrid_token', token);
export const removeAuthToken = () => localStorage.removeItem('greengrid_token');

export const getUser = () => {
  const u = localStorage.getItem('greengrid_user');
  return u ? JSON.parse(u) : null;
};
export const setUser = (user) => localStorage.setItem('greengrid_user', JSON.stringify(user));
export const removeUser = () => localStorage.removeItem('greengrid_user');

async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    if (response.status === 401) {
      // Unauthorized: remove stored credentials if invalid
      if (!endpoint.includes('/api/auth/login')) {
        removeAuthToken();
        removeUser();
      }
    }
    
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errorMsg = data.detail || data.message || `Error: ${response.statusText}`;
      throw new Error(errorMsg);
    }
    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

export const api = {
  // Auth
  login: (credentials) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => request('/api/auth/me'),

  // Nodes
  getNodes: () => request('/api/nodes'),
  getNode: (id) => request(`/api/nodes/${id}`),
  createNode: (data) => request('/api/nodes', { method: 'POST', body: JSON.stringify(data) }),
  updateNodeStatus: (id, status) => request(`/api/nodes/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Tasks
  getTasks: (status = '') => request(`/api/tasks${status ? `?status=${status}` : ''}`),
  getTask: (id) => request(`/api/tasks/${id}`),
  createTask: (data) => request('/api/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id, data) => request(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  cancelTask: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
  executeTask: (id, operation = 'edge_detection') => request(`/api/tasks/${id}/execute`, { method: 'POST', body: JSON.stringify({ operation }) }),

  // Energy
  getEnergyCurrent: () => request('/api/energy/current'),
  getEnergyForecast: (hours = 24) => request(`/api/energy/forecast?hours=${hours}`),
  getEnergyHistory: () => request('/api/energy/history'),
  setSimulatedHour: (hour) => request('/api/energy/set_hour', { method: 'POST', body: JSON.stringify({ hour }) }),

  // Scheduler
  runScheduler: (weights) => request('/api/scheduler/run', { method: 'POST', body: JSON.stringify(weights || {}) }),
  getSchedulerResults: () => request('/api/scheduler/results'),

  // Analytics
  getAnalyticsOverview: () => request('/api/analytics/overview'),
  getCarbonAnalytics: () => request('/api/analytics/carbon'),

  // Blockchain
  getBlockchainStatus: () => request('/api/blockchain/status'),
  getBlockchainTransactions: (limit = 30) => request(`/api/blockchain/transactions?limit=${limit}`),

  // Rewards
  getRewards: () => request('/api/rewards'),
  getRewardsLeaderboard: () => request('/api/rewards/leaderboard'),

  // Decentralized Network
  getNetworkTopology: () => request('/api/network/topology'),
  getNetworkGossip: () => request('/api/network/gossip'),

  // Activity Logs
  getActivityLogs: (category = '', limit = 50) => request(`/api/activity?limit=${limit}${category ? `&category=${category}` : ''}`),

  // Real-World Devices & Interactive Appliance Control
  getNodeDevices: (id) => request(`/api/nodes/${id}/devices`),
  controlNodeDevice: (nodeId, deviceType, settings) => request(`/api/nodes/${nodeId}/devices/control`, { method: 'POST', body: JSON.stringify({ device_type: deviceType, settings }) }),


  // Supabase Backend Storage
  getSupabaseStatus: () => request('/api/supabase/status'),
  updateSupabaseConfig: (data) => request('/api/supabase/config', { method: 'POST', body: JSON.stringify(data) }),
  syncToSupabase: () => request('/api/supabase/sync', { method: 'POST' }),
  getSupabaseSchema: () => request('/api/supabase/schema'),
};
