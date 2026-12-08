import {getApiErrorMessage} from './apiError';

// Сообщения об ошибках seller-service на русском (design.md D2).
// Тексты 409 сравниваются по подстрокам шаблонов seller-service (MessageKeys, spec seller-onboarding
// Seller service error messages); незнакомый текст дает общее сообщение по контексту.
const serverText = (error) => String(error?.data?.message ?? error?.message ?? '');

const KNOWN_409 = [
    ['pending application', 'У вас уже есть заявка на рассмотрении'],
    ['already has a pending change request', 'У магазина уже есть заявка на изменение на рассмотрении'],
    ['Inn [', 'Этот ИНН уже на проверке или принадлежит продавцу'],
    ['Inn with number', 'Этот ИНН уже принадлежит продавцу'],
    ['is already used by another account', 'Этот email уже используется другим аккаунтом'],
    ['Seller with name', 'Продавец с таким названием уже существует'],
    ['Seller name [', 'Продавец с таким названием уже на рассмотрении'],
    ['Store with name', 'Магазин с таким названием уже есть'],
    ['already reviewed', 'Заявка уже рассмотрена'],
    ['Seller already exists', 'У вас уже есть аккаунт продавца'],
    ['is blocked', 'Магазин заблокирован модератором'],
    ['Seller is not active', 'Продавец заблокирован: действие недоступно'],
    ['has status [', 'Действие недоступно в текущем статусе продавца или магазина'],
];

const FALLBACK_409 = {
    form: 'Название, ИНН или email уже используются',
    review: 'Заявку нельзя обработать: данные конфликтуют',
    cabinet: 'Действие недоступно: проверьте статус продавца и магазина или заявки на рассмотрении',
};

// context: 'form' — подача заявки покупателем, 'review' — модератор, 'cabinet' — кабинет продавца.
export const getSellerApiErrorMessage = (error, context = 'form') => {
    if (error?.status === 409) {
        const text = serverText(error);
        const known = KNOWN_409.find(([needle]) => text.includes(needle));
        return known ? known[1] : FALLBACK_409[context] || FALLBACK_409.form;
    }
    if (error?.status === 403 && context === 'review') return 'Нельзя рассматривать собственную заявку';
    const notFound = {review: 'Заявка не найдена', cabinet: 'Не найдено'}[context] || 'Не найдено';
    return getApiErrorMessage(error, {404: notFound});
};
