import { apiRequest } from './apiClient';

export const getAllOrders = (token) => apiRequest('/admin/orders', { token });

export const updateOrderStatus = (id, status, token) => apiRequest(
  `/admin/orders/${encodeURIComponent(id)}`,
  { method: 'PATCH', token, body: JSON.stringify({ status }) }
);
