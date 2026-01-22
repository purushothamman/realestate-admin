import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Create axios instance with base URL
const apiClient = axios.create({
    baseURL: 'http://localhost:5000/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token to headers
apiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            console.log("Found token, attaching to request header");
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            console.log("No token found in storage");
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid, clear storage
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('userRole');
        }
        return Promise.reject(error);
    }
);

export const authService = {
    login: async (email, password) => {
        const response = await apiClient.post('/auth/login', { email, password });
        // Store token and role
        if (response.data.token) {
            console.log("Login successful, storing token:", response.data.token);
            await AsyncStorage.setItem('token', response.data.token);
            await AsyncStorage.setItem('userRole', response.data.role);
        }
        return response.data;
    },
    logout: async () => {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('userRole');
    }
};

export const userService = {
    getUsers: async () => {
        const response = await apiClient.get('/users');
        return { data: response.data, status: response.status };
    },
    updateUserBlockStatus: async (id, is_blocked) => {
        const response = await apiClient.patch(`/users/${id}/block`, { is_blocked });
        return { data: response.data, status: response.status };
    },
};

export const builderService = {
    getBuilders: async () => {
        const response = await apiClient.get('/builders');
        return { data: response.data, status: response.status };
    },
    approveBuilderKyc: async (builderId) => {
        const response = await apiClient.patch(`/builders/${builderId}/approve`);
        return { data: response.data, status: response.status };
    },
    rejectBuilderKyc: async (builderId) => {
        const response = await apiClient.patch(`/builders/${builderId}/reject`);
        return { data: response.data, status: response.status };
    },
    updateUserBlockStatus: async (userId, is_blocked) => {
        const endpoint = is_blocked ? `/builders/${userId}/block` : `/builders/${userId}/unblock`;
        const response = await apiClient.patch(endpoint);
        return { data: response.data, status: response.status };
    },
};

export const propertyService = {
    getProperties: async () => {
        const response = await apiClient.get('/properties/admin/all');
        return { data: response.data, status: response.status };
    },
    updatePropertyStatus: async (id, status) => {
        const response = await apiClient.patch(`/properties/${id}/status`, { status });
        return { data: response.data, status: response.status };
    },
};

export default apiClient;
