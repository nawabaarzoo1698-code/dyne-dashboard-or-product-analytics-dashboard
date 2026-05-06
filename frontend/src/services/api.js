import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

export const importFile = (formData, onProgress) =>
  API.post('/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  });

export const fetchProducts = (params) => API.get('/products', { params });
export const fetchProduct = (id) => API.get(`/products/${id}`);
export const fetchCategories = () => API.get('/categories');
export const fetchSummary = () => API.get('/analytics/summary');
export const fetchProductsPerCategory = () => API.get('/analytics/products-per-category');
export const fetchTopReviewed = (limit = 10) => API.get('/analytics/top-reviewed', { params: { limit } });
export const fetchDiscountDistribution = () => API.get('/analytics/discount-distribution');
export const fetchCategoryAvgRating = () => API.get('/analytics/category-avg-rating');

export default API;
