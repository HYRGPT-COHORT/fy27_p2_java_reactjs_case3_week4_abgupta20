import apiClient from './client';

// all the calls that talk to the users service
export const userService = {
  // get every user
  getUsers: () => apiClient.get('/users').then((r) => r.data),

  // make a new user
  createUser: (payload) => apiClient.post('/users', payload).then((r) => r.data),

  // log a user in
  login: (credentials) =>
    apiClient.post('/users/login', credentials).then((r) => r.data),

  // get one user by their id
  getUser: (userId) => apiClient.get(`/users/${userId}`).then((r) => r.data),

  // get the issues that belong to a user
  getUserIssues: (userId) =>
    apiClient.get(`/users/${userId}/issues`).then((r) => r.data),

  // get the issues for a user using their username
  getUserIssuesByUsername: (username) =>
    apiClient.get(`/users/username/${username}/issues`).then((r) => r.data),
};

export default userService;
