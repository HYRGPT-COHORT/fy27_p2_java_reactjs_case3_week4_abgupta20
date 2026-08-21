import apiClient from './client';

// backend sometimes hands back a single object instead of a list, so wrap it
const toArray = (data) => (Array.isArray(data) ? data : data ? [data] : []);

export const issueService = {
  getIssues: () => apiClient.get('/issues').then((r) => toArray(r.data)),

  getIssue: (id) => apiClient.get(`/issues/${id}`).then((r) => r.data),

  createIssue: (payload) => apiClient.post('/issues', payload).then((r) => r.data),

  updateIssue: (id, payload) =>
    apiClient.put(`/issues/${id}`, payload).then((r) => r.data),

  getIssuesByProject: (projectId) =>
    apiClient.get(`/issues/project/${projectId}`).then((r) => toArray(r.data)),

  // issues an owner created (route is /issues/owner/{ownerId})
  getIssuesByUser: (userId) =>
    apiClient.get(`/issues/owner/${userId}`).then((r) => toArray(r.data)),

  getIssuesByAssignee: (assigneeId) =>
    apiClient.get(`/issues/assignee/${assigneeId}`).then((r) => toArray(r.data)),
};

export default issueService;
