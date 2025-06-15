// API Configuration
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '' // In production, same origin
  : 'http://localhost:5002'; // Development Flask server

// Helper function for API calls
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}/api${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, defaultOptions);
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  
  return response.json();
}

// Project APIs
export const projectsAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/api/projects`);
    if (!response.ok) throw new Error('Failed to fetch projects');
    return response.json();
  },

  getById: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/api/projects/${id}`);
    if (!response.ok) throw new Error('Failed to fetch project');
    return response.json();
  },

  create: async (data: any) => {
    const response = await fetch(`${API_BASE_URL}/api/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create project');
    return response.json();
  },

  update: async (id: number, data: any) => {
    const response = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update project');
    return response.json();
  },
  
  // Get project with full details (photos, tasks, etc)
  getWithDetails: (id: number) => apiCall(`/projects/${id}?include_details=true`),
};

// Materials API
export const materialsAPI = {
  getAll: () => apiCall('/materials'),
  
  create: (material: any) => apiCall('/materials', {
    method: 'POST',
    body: JSON.stringify(material),
  }),
  
  update: (id: number, material: any) => apiCall(`/materials/${id}`, {
    method: 'PUT',
    body: JSON.stringify(material),
  }),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => apiCall('/analytics/dashboard'),
  getCostAccuracy: () => apiCall('/analytics/cost-accuracy'),
};

// Workflow Management APIs
export const workflowAPI = {
  // Photos
  uploadPhoto: async (projectId: number, file: File, metadata: any) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('project_id', projectId.toString());
    formData.append('metadata', JSON.stringify(metadata));
    
    return apiCall('/photos', {
      method: 'POST',
      headers: {}, // Let browser set Content-Type for FormData
      body: formData,
    });
  },
  
  getProjectPhotos: (projectId: number) => apiCall(`/projects/${projectId}/photos`),
  
  // Tasks
  createTask: (task: any) => apiCall('/tasks', {
    method: 'POST',
    body: JSON.stringify(task),
  }),
  
  updateTaskStatus: (taskId: number, status: string) => apiCall(`/tasks/${taskId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  }),
  
  // Crew Management
  getCrewMembers: () => apiCall('/crew'),
  
  createCrewMember: (member: any) => apiCall('/crew', {
    method: 'POST',
    body: JSON.stringify(member),
  }),
  
  // Schedules
  getSchedules: (date?: string) => apiCall(`/schedules${date ? `?date=${date}` : ''}`),
  
  createSchedule: (schedule: any) => apiCall('/schedules', {
    method: 'POST',
    body: JSON.stringify(schedule),
  }),
};

// n8n Integration
export const n8nAPI = {
  triggerEstimate: (projectData: any) => apiCall('/n8n/trigger-estimate', {
    method: 'POST',
    body: JSON.stringify(projectData),
  }),
}; 