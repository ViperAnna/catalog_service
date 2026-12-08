import {create} from 'zustand';
import {api} from '../services/api';

// Модерация в seller-service (design.md D1). Без кэша: экраны всегда читают свежие данные.
const SELLER_APPS = '/moderator/seller-applications';
const STORE_CHANGES = '/moderator/store-change-requests';

const list = async (url) => {
    const {data} = await api.get(url);
    return Array.isArray(data) ? data : [];
};

const one = async (url) => (await api.get(url)).data;

export const useModerationStore = create(() => ({
    fetchPendingApplications: () => list(`${SELLER_APPS}/pending`),
    fetchApplication: (id) => one(`${SELLER_APPS}/${encodeURIComponent(id)}`),
    approveApplication: (id) => api.post(`${SELLER_APPS}/${encodeURIComponent(id)}/approve`),
    rejectApplication: (id, moderatorComment) =>
        api.post(`${SELLER_APPS}/${encodeURIComponent(id)}/reject`, {moderatorComment}),

    fetchPendingStoreChanges: () => list(`${STORE_CHANGES}/pending`),
    fetchStoreChange: (id) => one(`${STORE_CHANGES}/${encodeURIComponent(id)}`),
    approveStoreChange: (id) => api.post(`${STORE_CHANGES}/${encodeURIComponent(id)}/approve`),
    rejectStoreChange: (id, moderatorComment) =>
        api.post(`${STORE_CHANGES}/${encodeURIComponent(id)}/reject`, {moderatorComment}),
}));
