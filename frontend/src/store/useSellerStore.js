import {create} from 'zustand';
import {api} from '../services/api';

// Продавец и его заявки в seller-service (design.md D2). Без кэша: кабинет читает свежие данные.
export const useSellerStore = create(() => ({
    fetchMe: async () => (await api.get('/sellers/me')).data,

    // Последняя заявка; 404 — заявок нет → null.
    fetchCurrentApplication: async () => {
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

    // Контроллер читает @ModelAttribute — параметры формы, не JSON (design.md D3).
    // Пустой email не передается: поле необязательное.
    submitUpdate: async ({phoneNumber, email, paymentAccount}) => {
        const params = new URLSearchParams();
        params.append('phoneNumber', phoneNumber);
        params.append('paymentAccount', paymentAccount);
        if (email) params.append('email', email);
        const {data} = await api.put('/seller-applications/update', params, {
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        });
        return data;
    },

    submitDeletion: async (reason) => (await api.delete('/seller-applications/deletion', {data: {reason}})).data,

    submitUnblock: async (reason) => (await api.post('/seller-applications/unblock', {reason})).data,
}));
