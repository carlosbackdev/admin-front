import axios from 'axios';
import { getToken, logout } from './auth';

// Create axios instance with base URL from environment variables
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Export image server URL for use in components
export const IMAGE_SERVER_URL = import.meta.env.VITE_IMAGE_SERVER_URL || 'http://localhost:3001';

// Añade el JWT del admin a cada petición al back
api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Sesión caducada o sin permisos: cerrar sesión y volver al login
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const isLoginCall = error.config?.url?.includes('/auth/login');
        if ((status === 401 || status === 403) && !isLoginCall) {
            logout();
            if (window.location.pathname !== '/login') {
                window.location.assign('/login');
            }
        }
        console.error('API Error:', error.response || error.message);
        return Promise.reject(error);
    }
);

export const authApi = {
    login: (email, password) => api.post('/auth/login', { email, password }),
};

export const productsApi = {
    getAll: () => api.get('/products/admin/all'),
    getById: (id) => api.get(`/products/admin/${id}`),
    create: (data) => api.post('/products/admin/save', data),
    update: (data) => api.put('/products/admin/update', data),
    delete: (id) => api.delete(`/products/admin/admin/delete/${id}`),
    import: (url, categoryId) => api.post('/products/admin/import', { url, categoryId }),
    scrapeUpdate: () => api.post('/products/admin/scripting-update'),
    getImages: (productId) => api.post(`/products-images/get-image/${productId}`),
    getPrimaryImage: (productId) => api.post(`/products-images/get-image/home/${productId}`),
    addImage: (productId, imageUrl) => api.post(`/products-images/admin/${productId}/images`, { imageUrl }),
    selectPrimaryImage: (productId, imageId) => api.post(`/products-images/admin/${productId}/images/${imageId}/primary`),
    deleteImage: (productId, imageId) => api.delete(`/products-images/admin/${productId}/images/${imageId}`),
    setPrimaryImage: (productId, imageUrl) => api.post(`/products-images/admin/${productId}/primary`, { imageUrl }),
};

export const categoriesApi = {
    getAll: () => api.get('/categories/get/all'),
    create: (data) => api.post('/categories/admin/save', data),
    delete: (id) => api.delete(`/categories/admin/delete/${id}`),
};

export const ordersApi = {
    getByStatus: (status) => api.get(`/orders/admin/status/${status}`),
    getById: (id) => api.get(`/orders/admin/${id}`),
    updateStatus: (id, status, notes, trackingUrl) => api.patch(`/orders/admin/${id}/status`, { status, notes, trackingUrl }),
    retryShipmentEmail: (id) => api.post(`/orders/admin/${id}/shipment-email`),
    delete: (id) => api.delete(`/orders/admin/${id}`),
};

export const customersApi = {
    getAll: (query) => api.get('/users/admin', { params: new URLSearchParams(query) }),
    getById: (id) => api.get(`/users/admin/${id}`),
};

export const leadsApi = {
    getAll: () => api.get('/leads/admin'),
};

export const trackingApi = {
    getUpdate: (orderId) => api.post(`/track/track-udpate/${orderId}`),
    getOrder: (orderId) => api.get(`/track/track-order/${orderId}`),
    scrape: (trackingNumber, orderId) => api.post('/track/admin/scrape', { trackingNumber, orderId }),
};

export const configApi = {
    getProfitMargin: () => api.get('/config/profit-margin'),
    updateProfitMargin: (percentage) => api.put(`/config/profit-margin?percentage=${percentage}`),
};

export const bestProductsApi = {
    getAll: () => api.get('/best/get-products'),
    add: (id) => api.post(`/best/admin/set-products/${id}`),
    remove: (id) => api.post(`/best/admin/delete/${id}`),
};

export const bannersApi = {
    getAll: () => api.get('/home-banners/get'),
    create: (data) => api.post('/home-banners/admin/create', data),
    update: (data) => api.put('/home-banners/admin/update', data),
    delete: (id) => api.delete(`/home-banners/admin/delete/${id}`),
};

export const blogApi = {
    getAll: () => api.get('/blog/get/all'),
    getById: (id) => api.get(`/blog/get/${id}`),
    create: (data) => api.post('/blog/admin/create', data),
    update: (data) => api.put('/blog/admin/update', data),
    delete: (id) => api.delete(`/blog/admin/delete/${id}`),
};

export const dtcApi = {
    getAll: () => api.get('/dtc/admin'),
    create: (entry) => api.post('/dtc/admin', entry),
    update: (entry) => api.put(
        `/dtc/admin/${encodeURIComponent(entry.model)}/${encodeURIComponent(entry.guide.code)}`,
        entry,
    ),
};

// Upload API for images
export const uploadApi = {
    uploadImage: async (file) => {
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch(`${IMAGE_SERVER_URL}/api/upload/image`, {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        if (!response.ok || !result.success || !result.data?.publicUrl) {
            throw new Error(result.message || 'No se ha podido subir la imagen');
        }
        return result;
    }
};

export default api;
