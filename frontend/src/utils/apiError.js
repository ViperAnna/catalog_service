// Сообщения об ошибках API на русском по HTTP-коду. Текст сервера не показывается:
// у order-service он технический и на английском.
const DEFAULT_MESSAGES = {
    401: 'Нет доступа',
    403: 'Нет доступа',
    503: 'Каталог временно недоступен, повторите позже',
};

const NETWORK_MESSAGE = 'Нет связи с сервером';
const FALLBACK_MESSAGE = 'Произошла ошибка, попробуйте ещё раз';

export const getApiErrorMessage = (error, overrides = {}) => {
    const status = error?.status;
    if (status && overrides[status]) return overrides[status];
    if (!status) return overrides.network || NETWORK_MESSAGE;
    return DEFAULT_MESSAGES[status] || overrides.default || FALLBACK_MESSAGE;
};
