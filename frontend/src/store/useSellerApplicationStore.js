import {create} from 'zustand';
import {api} from '../services/api';

// Заявки текущего пользователя в seller-service (design.md D1).
export const useSellerApplicationStore = create(() => ({
    // Последняя заявка; 404 означает «заявок нет» → null.
    fetchCurrent: async () => {
        try {
            const {data} = await api.get('/seller-applications/me');
            return data ?? null;
        } catch (e) {
            if (e?.status === 404) return null;
            throw e;
        }
    },

    fetchHistory: async () => {
        const {data} = await api.get('/seller-applications/history');
        return Array.isArray(data) ? data : [];
    },

    submitRegistration: async (form) => {
        const {data} = await api.post('/seller-applications/registration', form);
        return data;
    },
}));
