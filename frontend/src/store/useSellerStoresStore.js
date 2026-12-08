import {create} from 'zustand';
import {api} from '../services/api';

// Магазины текущего продавца (seller-service GET /stores, роль SELLER).
// Нужны для проверки владения товаром во frontend; ошибка загрузки не показывается —
// кнопки управления товаром просто скрыты.
export const useSellerStoresStore = create((set, get) => ({
    stores: [],
    loading: false,
    loaded: false,
    error: null,

    fetchStores: async () => {
        set({loading: true, error: null});
        try {
            const {data} = await api.get('/stores');
            set({stores: Array.isArray(data) ? data : [], loading: false, loaded: true});
            return data;
        } catch (e) {
            set({loading: false, error: e});
            throw e;
        }
    },

    // Вызывать только для роли SELLER: другим ролям seller-service ответит 403.
    ensureStores: async () => {
        if (get().loaded || get().loading) return;
        try {
            await get().fetchStores();
        } catch {
            // некритично: кнопки управления товаром останутся скрыты
        }
    },

    // Создание и удаление обновляют список, чтобы права на страницах товаров были актуальны.
    createStore: async (form) => {
        const {data} = await api.post('/stores', form);
        await get().fetchStores().catch(() => {});
        return data;
    },

    // PUT создает заявку на изменение (PENDING), а не меняет магазин.
    updateStore: async (id, form) => (await api.put(`/stores/${encodeURIComponent(id)}`, form)).data,

    deleteStore: async (id) => {
        await api.delete(`/stores/${encodeURIComponent(id)}`);
        await get().fetchStores().catch(() => {});
    },

    fetchStore: async (id) => (await api.get(`/stores/${encodeURIComponent(id)}`)).data,

    fetchChangeRequests: async (id) => {
        const {data} = await api.get(`/stores/${encodeURIComponent(id)}/change-requests`);
        return Array.isArray(data) ? data : [];
    },

    fetchStoreProducts: async (id) => {
        const {data} = await api.get(`/products/stores/${encodeURIComponent(id)}/products`);
        return Array.isArray(data) ? data : [];
    },

    ownsStore: (storeId) =>
        storeId !== undefined && storeId !== null &&
        get().stores.some((s) => String(s.id) === String(storeId)),
}));
