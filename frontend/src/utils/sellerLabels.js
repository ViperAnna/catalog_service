// Подписи и цвета статусов seller-service на русском (design.md D4).
// Незнакомое значение возвращается как есть.
const pick = (map, value, fallback) => (value in map ? map[value] : fallback ?? value);

const APPLICATION_TYPE = {
    REGISTRATION: 'Регистрация',
    UPDATE: 'Изменение данных',
    DELETION: 'Удаление',
    UNBLOCK: 'Разблокировка',
};

const APPLICATION_STATUS = {
    PENDING: 'На рассмотрении',
    APPROVED: 'Одобрена',
    REJECTED: 'Отклонена',
    CANCELED: 'Отменена',
};

const APPLICATION_STATUS_COLOR = {
    PENDING: 'bg-amber-100 text-amber-800',
    APPROVED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
    CANCELED: 'bg-gray-200 text-gray-700',
};

// Статусы продавца и магазина (ACTIVE | BLOCKED)
const ENTITY_STATUS = {
    ACTIVE: 'Активен',
    BLOCKED: 'Заблокирован',
};

const ENTITY_STATUS_COLOR = {
    ACTIVE: 'bg-green-100 text-green-800',
    BLOCKED: 'bg-red-100 text-red-800',
};

const DEFAULT_COLOR = 'bg-gray-100 text-gray-700';

export const getApplicationTypeLabel = (type) => pick(APPLICATION_TYPE, type);
export const getApplicationStatusLabel = (status) => pick(APPLICATION_STATUS, status);
export const getApplicationStatusColor = (status) => pick(APPLICATION_STATUS_COLOR, status, DEFAULT_COLOR);
export const getEntityStatusLabel = (status) => pick(ENTITY_STATUS, status);
export const getEntityStatusColor = (status) => pick(ENTITY_STATUS_COLOR, status, DEFAULT_COLOR);
