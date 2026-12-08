import {create} from 'zustand';
import {api} from '../services/api';

// Есть ли товар в вишлисте краткой формы (productIds из GET /wishlists).
export const hasProduct = (wishlist, productId) =>
    Array.isArray(wishlist?.productIds) && wishlist.productIds.some((id) => String(id) === String(productId));

export const useWishlistStore = create((set, get) => ({
    wishlists: [],
    loading: false,
    loaded: false,
    error: null,
    current: null,
    detailLoading: false,
    detailError: null,

    fetchWishlists: async () => {
        set({loading: true, error: null});
        try {
            const {data} = await api.get('/wishlists');
            set({wishlists: Array.isArray(data) ? data : [], loading: false, loaded: true});
            return data;
        } catch (e) {
            set({loading: false, error: e?.message || 'Не удалось загрузить списки'});
            throw e;
        }
    },

    ensureWishlists: async () => {
        if (get().loaded || get().loading) return;
        try {
            await get().fetchWishlists();
        } catch {
            // индикация не критична — молча
        }
    },

    fetchWishlistById: async (id) => {
        set({detailLoading: true, detailError: null, current: null});
        try {
            const {data} = await api.get(`/wishlists/${id}`);
            set({current: data ?? null, detailLoading: false});
            return data;
        } catch (e) {
            set({detailLoading: false, detailError: e?.message || 'Не удалось загрузить список'});
            throw e;
        }
    },

    clearCurrent: () => set({current: null, detailError: null}),

    createWishlist: async (name) => {
        const response = await api.post('/wishlists', {name: name.trim()});
        await get().fetchWishlists();
        return response;
    },

    updateWishlist: async (id, name) => {
        const response = await api.put(`/wishlists/${id}`, {name: name.trim()});
        await get().fetchWishlists();
        return response;
    },

    deleteWishlist: async (id) => {
        const response = await api.delete(`/wishlists/${id}`);
        set((state) => ({wishlists: state.wishlists.filter((w) => w.id !== id)}));
        return response;
    },

    // wishlists хранит только краткую форму GET /wishlists ({productCount, productIds, ...}):
    // после изменения состава список перечитывается (каталог при этом не вызывается),
    // а полный ответ мутации обновляет только current — открытую страницу списка.
    _refreshList: async () => {
        try {
            await get().fetchWishlists();
        } catch {
            // список обновится при следующей загрузке
        }
    },

    addProduct: async (wishlistId, productId) => {
        try {
            const {data} = await api.post(`/wishlists/${wishlistId}/products/${productId}`);
            set((state) => ({current: state.current?.id === data?.id ? data : state.current}));
            await get()._refreshList();
            return data;
        } catch (e) {
            // 409: товар уже в списке или достигнут лимит. Списки перечитываются, признак
            // alreadyInList позволяет показать «уже в списке» вместо ошибки.
            if (e?.status === 409) {
                await get()._refreshList();
                const target = get().wishlists.find((w) => w.id === wishlistId);
                e.alreadyInList = hasProduct(target, productId);
            }
            throw e;
        }
    },

    removeProduct: async (wishlistId, productId) => {
        const {data} = await api.delete(`/wishlists/${wishlistId}/products/${productId}`);
        set((state) => ({current: state.current?.id === data?.id ? data : state.current}));
        await get()._refreshList();
        return data;
    },
}));
