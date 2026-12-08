export const ORDER_STATUS = {
    CREATED: 'CREATED',
    CANCELLED: 'CANCELLED',
};

export const getOrderStatusLabel = (status) => {
    switch (status) {
        case 'CREATED': return 'Создан';
        case 'CANCELLED': return 'Отменен';
        default: return status;
    }
};

export const getOrderStatusColor = (status) => {
    switch (status) {
        case 'CREATED': return 'bg-green-100 text-green-800';
        case 'CANCELLED': return 'bg-gray-200 text-gray-700';
        default: return 'bg-gray-100 text-gray-700';
    }
};

// Номер заказа для показа: первые 8 символов UUID (отдельного номера в API нет).
export const formatOrderNumber = (id) => `№ ${String(id ?? '').slice(0, 8).toUpperCase()}`;

export const formatRub = (value) => `${Number(value ?? 0).toLocaleString('ru-RU')} ₽`;
