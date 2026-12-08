import {create} from 'zustand';
import {api} from '../services/api';

const EMPTY_CART = {items: [], total: 0, itemsCount: 0};

// Корзина покупателя (order-service /cart). Цены и суммы только из ответа сервера:
// после каждой мутации корзина перечитывается (PUT возвращает лишь {productId, quantity}).
export const useCartStore = create((set, get) => ({
    cart: EMPTY_CART,
    loading: false,
    loaded: false,
    error: null,
    pending: [],
    checkingOut: false,

    fetchCart: async () => {
        set({loading: true, error: null});
        try {
            const {data} = await api.get('/cart');
            set({cart: data ?? EMPTY_CART, loading: false, loaded: true});
            return data;
        } catch (e) {
            set({loading: false, error: e});
            throw e;
        }
    },

    // Один раз для счетчика в шапке; ошибка не показывается — счетчик просто скрыт.
    ensureCart: async () => {
        if (get().loaded || get().loading) return;
        try {
            await get().fetchCart();
        } catch {
            // счетчик некритичен
        }
    },

    hasProduct: (productId) => get().cart.items.some((i) => i.productId === productId),

    isPending: (productId) => get().pending.includes(productId),

    // Блокирует операции с позицией на время запроса и перечитывает корзину после него.
    _withPending: async (productId, request) => {
        set((s) => ({pending: [...s.pending, productId]}));
        try {
            return await request();
        } finally {
            try {
                await get().fetchCart();
            } catch {
                // ошибку загрузки покажет страница корзины
            }
            set((s) => ({pending: s.pending.filter((id) => id !== productId)}));
        }
    },

    addItem: (productId) =>
        get()._withPending(productId, () => api.post('/cart/items', {productId, quantity: 1})),

    setQuantity: (productId, quantity) =>
        get()._withPending(productId, () => api.put(`/cart/items/${productId}`, {quantity})),

    removeItem: (productId) =>
        get()._withPending(productId, () => api.delete(`/cart/items/${productId}`)),

    clearCart: async () => {
        await api.delete('/cart');
        set({cart: EMPTY_CART, loaded: true, error: null});
    },

    // Оформление заказа из всей корзины. Возвращает созданный заказ (OrderResponse).
    checkout: async () => {
        if (get().checkingOut) return null;
        set({checkingOut: true});
        try {
            const {data} = await api.post('/orders');
            set({cart: EMPTY_CART, loaded: true, error: null});
            return data;
        } catch (e) {
            try {
                await get().fetchCart();
            } catch {
                // ошибку загрузки покажет страница корзины
            }
            throw e;
        } finally {
            set({checkingOut: false});
        }
    },
}));
