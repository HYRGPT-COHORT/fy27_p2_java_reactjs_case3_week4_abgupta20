import apiClient from './client';

// backend sometimes hands back a single object instead of a list, so wrap it
const toArray = (data) => (Array.isArray(data) ? data : data ? [data] : []);

export const projectService = {
  getProjects: () => apiClient.get('/projects').then((r) => r.data),

  getProject: (projectId) =>
    apiClient.get(`/projects/${projectId}`).then((r) => r.data),

  createProject: (payload) =>
    apiClient.post('/projects', payload).then((r) => r.data),

  updateProject: (projectId, payload) =>
    apiClient.put(`/projects/${projectId}`, payload).then((r) => r.data),

  deleteProject: (projectId) =>
    apiClient.delete(`/projects/${projectId}`).then((r) => r.data),

  getProjectIssues: (projectId) =>
    apiClient.get(`/projects/${projectId}/issues`).then((r) => toArray(r.data)),

  getProjectsByUser: (userId) =>
    apiClient.get(`/projects/owner/${userId}`).then((r) => toArray(r.data)),
};

export default projectService;
