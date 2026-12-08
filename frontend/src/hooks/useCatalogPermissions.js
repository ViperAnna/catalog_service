import {useEffect} from 'react';
import {useAuthStore} from '../store/useAuthStore';
import {useSellerStoresStore} from '../store/useSellerStoresStore';

// Кто во frontend видит действия изменения каталога (design.md D1).
// Только показ: проверки ролей и владения выполняют сервисы.
// mock-режим (аутентификация выключена) — всё разрешено, как ссылки администратора.
export const useCatalogPermissions = () => {
    const authEnabled = useAuthStore((s) => s.authEnabled);
    const authenticated = useAuthStore((s) => s.authenticated);
    const hasRole = useAuthStore((s) => s.hasRole);
    const stores = useSellerStoresStore((s) => s.stores);
    const ensureStores = useSellerStoresStore((s) => s.ensureStores);

    const isSeller = authEnabled && authenticated && hasRole('SELLER');

    // Магазины загружаются только продавцу: остальным GET /stores ответит 403.
    useEffect(() => {
        if (isSeller) ensureStores();
    }, [isSeller, ensureStores]);

    const canManageCategories = !authEnabled || (authenticated && hasRole('ADMIN'));

    const canManageProduct = (product) => {
        if (!authEnabled) return true;
        if (!isSeller || product?.storeId === undefined || product?.storeId === null) return false;
        return stores.some((s) => String(s.id) === String(product.storeId));
    };

    return {canManageCategories, canManageProduct};
};
