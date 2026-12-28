import { apiRequest } from './apiClient';

export const getMyOrders = (token) => apiRequest('/orders', { token });
export const placeOrder = (order, token) => apiRequest('/orders', {
  method: 'POST', token, body: JSON.stringify(order),
});
