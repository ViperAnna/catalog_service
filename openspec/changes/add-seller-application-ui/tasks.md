# Tasks

Меняется только `frontend/src`. Проверка: сборка `npx vite build --mode docker`
в `frontend/` без ошибок и ручная проверка на http://localhost (покупатель
`smoke-user`, модератор `smoke-moderator`, письма — Mailpit
http://localhost:8025). Коммиты делает пользователь.

## 1. Основа

- [x] 1.1 `utils/sellerLabels.js` (типы и статусы заявок, статусы продавца и магазина) по D4. Проверка (ревью): незнакомое значение возвращается как есть
- [x] 1.2 `utils/sellerValidation.js` по D3. Проверка (ревью): выражения совпадают с `SellerRegistrationRequest` и `StoreRequest`
- [x] 1.3 `utils/sellerApiError.js` по D2. Проверка (ревью): тексты сравниваются по подстрокам из spec `seller-onboarding`, незнакомый — общее сообщение
- [x] 1.4 `components/ui/ReasonDialog.jsx` по D6. Проверка: сборка; ревью — пустая причина не отправляется, лимит 500
- [x] 1.5 `store/useSellerApplicationStore.js` и `store/useModerationStore.js` по D1. Проверка (ревью): 404 `/me` → `null`, без кэша в модерации

## 2. Заявка покупателя

- [x] 2.1 `pages/SellerApplicationPage`: статус последней заявки, комментарий, пояснение после одобрения (D7), история, ошибка с «Повторить» (spec Current application status, Application history). Проверка в браузере: без заявок — форма; PENDING — статус без формы
- [x] 2.2 Форма заявки с проверкой полей и `POST /seller-applications/registration`, обработка 409 (spec Registration application form). Проверка в браузере: ИНН из 11 цифр не отправляется; корректная заявка → «На рассмотрении»; повторная подача при PENDING невозможна; письмо модератору в Mailpit
- [x] 2.3 Профиль: карточка «Стать продавцом» при `isBuyer()`; маршрут `/seller-application` в `App.jsx` (D5). Проверка в браузере: покупатель видит ссылку; аккаунт продавца получает «Недоступно»

## 3. Модерация

- [x] 3.1 Шапка: «Модерация» при роли MODERATOR; маршруты `/moderator/**` в `App.jsx` (D5). Проверка в браузере: модератор видит ссылку, покупатель — нет и получает «Доступ запрещен»
- [x] 3.2 `pages/ModeratorApplicationsPage` (очередь, вкладки очередей, пустое состояние, «Повторить») (spec Seller applications queue). Проверка в браузере: заявка из 2.2 видна в очереди
- [x] 3.3 `pages/ModeratorApplicationDetailPage`: данные, «Одобрить» через `ConfirmDialog`, «Отклонить» через `ReasonDialog`, 403/404/409 (spec Seller application review, Moderation error messages). Проверка в браузере: отказ без причины не отправляется; отказ с причиной → покупатель видит причину; одобрение → заявка уходит из очереди, у покупателя пояснение D7
- [x] 3.4 `pages/ModeratorStoreChangesPage` и `pages/ModeratorStoreChangeDetailPage` (spec Store change requests review). Проверка в браузере: после реализации `add-seller-cabinet-ui` — заявка на изменение магазина видна, одобряется и отклоняется; до нее — пустая очередь без ошибок

## 4. Интеграционная проверка

- [ ] 4.1 `docker compose up -d --build front`; сценарий: покупатель подает заявку → модератор отклоняет с причиной → покупатель видит причину и подает снова → модератор одобряет → в Keycloak появился аккаунт продавца (пароль задать в админке, если письма нет) → вход этим аккаунтом получает роль SELLER. Проверка: все шаги проходят; в Zipkin трасса approve через seller-service → user-service (gRPC)
- [x] 4.2 `openspec validate add-seller-application-ui --strict` проходит
