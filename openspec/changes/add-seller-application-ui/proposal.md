# Proposal

## Why

seller-service уже реализует подачу заявки на продавца и ее модерацию
(`/seller-applications/**`, `/moderator/seller-applications/**`,
`/moderator/store-change-requests/**`), но во frontend нет ни одного экрана для
них. Пользователь не может стать продавцом через интерфейс, а модератор — увидеть
и рассмотреть заявки: весь путь «заявка → одобрение → аккаунт продавца» сейчас
проходит только через Postman.

## What Changes

- Покупатель (USER без SELLER):
  - страница «Стать продавцом» `/seller-application` со ссылкой из профиля;
  - форма заявки REGISTRATION (название, ИНН, телефон, email, расчетный счет) с
    проверками, как в seller-service;
  - статус последней заявки (`GET /seller-applications/me`), причина отказа,
    история заявок (`/history`); после одобрения — пояснение, что создан
    отдельный аккаунт продавца и на email из заявки отправлено письмо для
    установки пароля;
  - повторная подача после отказа; форма скрыта, пока заявка на рассмотрении.
- Модератор (MODERATOR):
  - ссылка «Модерация» в шапке;
  - очередь заявок продавцов `/moderator/applications` (все типы: REGISTRATION,
    UPDATE, DELETION, UNBLOCK), карточка заявки, «Одобрить» с подтверждением,
    «Отклонить» с обязательной причиной (до 500 символов);
  - очередь заявок на изменение магазинов `/moderator/store-changes`, карточка,
    одобрение и отказ с причиной.
- Сообщения об ошибках на русском по коду ответа и известным текстам
  seller-service (своя заявка — 403, уже рассмотрена — 409 и т. д.).

Бэкенд не меняется. Блокировка продавцов и магазинов модератором не входит: у
модератора нет API для списка продавцов и магазинов, а в заявке продавца нет его
id.

## Capabilities

### New Capabilities
- `frontend-seller-onboarding`: экраны подачи и отслеживания заявки на продавца
  покупателем.
- `frontend-moderation`: экраны модератора для рассмотрения заявок продавцов и
  заявок на изменение магазинов.

### Modified Capabilities
- `access-control`: добавляется требование `Frontend onboarding and moderation
  visibility` — кто видит экраны заявки и модерации во frontend.

## Impact

- Код: `frontend/src` — новые `store/useSellerApplicationStore.js`,
  `store/useModerationStore.js`, страницы `SellerApplicationPage`,
  `ModeratorApplicationsPage`, `ModeratorApplicationDetailPage`,
  `ModeratorStoreChangesPage`, `ModeratorStoreChangeDetailPage`, утилиты
  статусов заявок и ошибок seller-service; изменения `App.jsx`, `Header.jsx`,
  `ProfilePage`.
- Использует `utils/apiError.js` и HTTP-код в ошибке API из change
  `add-buyer-cart-orders-ui` (реализуется после него).
- API: существующие эндпоинты seller-service через gateway; новых зависимостей
  нет.
- Локальная проверка: письмо об установке пароля продавцу отправляет Keycloak;
  в `realm-export.json` нет настроек SMTP, поэтому локально пароль аккаунту
  продавца может понадобиться задать в админке Keycloak.
