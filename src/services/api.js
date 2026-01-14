import { MOCK_BUILDERS, MOCK_PROPERTIES, MOCK_USERS } from '../mock/data';

// In-memory data store to persist changes during the session
let users = [...MOCK_USERS];
let builders = [...MOCK_BUILDERS];
let properties = [...MOCK_PROPERTIES];

// Helper to simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const authService = {
    login: async (email, password) => {
        await delay(500);
        return { token: 'mock-token' };
    }
};

export const userService = {
    getUsers: async () => {
        await delay(500);
        return { data: [...users], status: 200 };
    },
    updateUserStatus: async (id, status) => {
        await delay(500);
        users = users.map(u => u.id === id ? { ...u, status } : u);
        return { data: { success: true }, status: 200 };
    },
};

export const builderService = {
    getBuilders: async () => {
        await delay(500);
        return { data: [...builders], status: 200 };
    },
    updateBuilderStatus: async (id, status) => {
        await delay(500);
        builders = builders.map(b => b.id === id ? { ...b, status } : b);
        return { data: { success: true }, status: 200 };
    },
    updateKycStatus: async (id, kyc_status) => {
        await delay(500);
        // Also update status logic if needed, mirroring screen logic
        const newStatus = kyc_status === 'approved' ? 'active' : 'inactive';
        builders = builders.map(b => b.id === id ? { ...b, kyc_status, status: newStatus } : b);
        return { data: { success: true }, status: 200 };
    },
};

export const propertyService = {
    getProperties: async () => {
        await delay(500);
        return { data: [...properties], status: 200 };
    },
    updatePropertyStatus: async (id, status) => {
        await delay(500);
        properties = properties.map(p => p.id === id ? { ...p, status } : p);
        return { data: { success: true }, status: 200 };
    },
};

// Export a dummy object for compatibility if anything imports apiClient directly
export default {
    interceptors: { request: { use: () => { } }, response: { use: () => { } } }
};
