import { apiRequest } from './apiClient';

export const signIn = (credentials) => apiRequest('/auth/login', {
  method: 'POST', body: JSON.stringify(credentials),
});

export const signUp = (details) => apiRequest('/auth/register', {
  method: 'POST', body: JSON.stringify(details),
});

export const signInWithGoogle = (credential) => apiRequest('/auth/google', {
  method: 'POST',
  body: JSON.stringify({ credential }),
});
