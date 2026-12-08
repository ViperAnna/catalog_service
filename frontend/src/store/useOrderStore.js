import {create} from 'zustand';
import {api} from '../services/api';

export const ORDERS_PAGE_SIZE = 20;

// Заказы покупателя (order-service /orders). Без кэша: состояние экрана хранит страница.
// Параметры передаются строкой в URL, а не config.params: realApi.get склеивает
// одновременные запросы по url.
export const useOrderStore = create(() => ({
    fetchOrders: async (page = 0) => {
        const {data} = await api.get(`/orders?page=${page}&size=${ORDERS_PAGE_SIZE}&sort=createdAt,desc`);
        return data;
    },

    fetchOrder: async (id) => {
        const {data} = await api.get(`/orders/${encodeURIComponent(id)}`);
        return data;
    },

    cancelOrder: async (id) => {
        const {data} = await api.post(`/orders/${encodeURIComponent(id)}/cancel`);
        return data;
    },
}));
