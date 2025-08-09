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

  delete: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete project');
    return response.json();
  },

  // Get project with full details (photos, tasks, etc)
  getWithDetails: (id: number) => apiCall(`/projects/${id}?include_details=true`),
};

// Export helper - download CSV of all projects
export const exportProjectsCSV = async () => {
  const projects = await projectsAPI.getAll();
  if (!projects.length) return;

  const headers = Object.keys(projects[0]);
  const lines = [headers.join(',')];
  for (const proj of projects) {
    const row = headers
      .map((h) => {
        const value = proj[h] ?? '';
        return `"${String(value).replace(/"/g, '""')}"`;
      })
      .join(',');
    lines.push(row);
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'projects.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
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
  getProfitabilityByType: () => apiCall('/analytics/profitability_by_type'),
  getMaterialCostTrends: () => apiCall('/analytics/material_cost_trends'),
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