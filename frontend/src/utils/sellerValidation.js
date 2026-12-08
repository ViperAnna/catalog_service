// Проверки полей как в seller-service (SellerRegistrationRequest, StoreRequest), design.md D3.
// Возвращают текст ошибки или null. Значения проверяются после обрезки пробелов по краям.
const PHONE_RE = /^(\+7|8)\d{10}$/;
const INN_RE = /^(\d{10}|\d{12})$/;
const ACCOUNT_RE = /^\d{20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const trim = (v) => String(v ?? '').trim();

export const validateRequiredText = (value, max, label = 'Поле') => {
    const v = trim(value);
    if (!v) return `${label}: обязательное поле`;
    if (v.length > max) return `${label}: не длиннее ${max} символов`;
    return null;
};

export const validateOptionalText = (value, max, label = 'Поле') =>
    trim(value).length > max ? `${label}: не длиннее ${max} символов` : null;

export const validateInn = (value) =>
    INN_RE.test(trim(value)) ? null : 'ИНН должен состоять из 10 или 12 цифр';

export const validatePhone = (value) =>
    PHONE_RE.test(trim(value)) ? null : 'Телефон в формате +7XXXXXXXXXX или 8XXXXXXXXXX';

export const validateEmail = (value, {required = true, max = 100} = {}) => {
    const v = trim(value);
    if (!v) return required ? 'Email: обязательное поле' : null;
    if (v.length > max) return `Email: не длиннее ${max} символов`;
    return EMAIL_RE.test(v) ? null : 'Некорректный email';
};

export const validatePaymentAccount = (value) =>
    ACCOUNT_RE.test(trim(value)) ? null : 'Расчетный счет должен состоять из 20 цифр';

// Обрезает строковые поля объекта по краям перед отправкой.
export const trimFields = (obj) =>
    Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));

export const hasErrors = (errors) => Object.values(errors).some(Boolean);
