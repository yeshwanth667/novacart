import { apiRequest } from './apiClient';

export const getProducts = () => apiRequest('/products');
export const getCategories = () => apiRequest('/categories');
export const getProduct = (id) => apiRequest(`/products/${encodeURIComponent(id)}`);
