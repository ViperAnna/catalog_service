# Design

## Context

Мотивация — proposal.md, требования — specs. Текущее состояние:

- frontend: React + zustand + react-hot-toast, `ProtectedRoute` с
  `requiredRole`/`forbiddenRole`, `ConfirmDialog`, `formatMoscowDateTime`.
  После `add-buyer-cart-orders-ui` ошибка API содержит `status`, а
  `utils/apiError.js` дает русский текст по коду.
- seller-service: `SellerApplicationResponse` — `id, sellerName, inn,
  phoneNumber, email, paymentAccount, sellerApplicationStatus
  (PENDING|APPROVED|REJECTED), applicationType
  (REGISTRATION|UPDATE|DELETION|UNBLOCK), moderatorComment, createdAt,
  updatedAt` (даты `yyyy-MM-dd HH:mm:ss`). `StoreChangeRequestResponse` — `id,
  storeId, storeName, description, email, phoneNumber, status,
  moderatorComment, createdAt, updatedAt`. Ошибки `{message, time}`; тексты на
  английском, часть зафиксирована в spec `seller-onboarding` (`User already has
  a pending application.`, `Inn [..] already in review.`, `Application with id:
  [..] already reviewed.`, `Moderator can't review own application.`).
- `/me` без заявок → 404; `/history` → пустой список. Approve отвечает 200/204
  без тела, reject принимает `{moderatorComment}`.
- Одобрение REGISTRATION создает отдельный аккаунт Keycloak с email заявки и
  отправляет письмо установки пароля (`executeActionsEmail`). Заявитель остается
  покупателем на своем аккаунте.

## Goals / Non-Goals

**Goals:** полный путь «заявка → рассмотрение» в UI; проверки формы совпадают с
серверными; модератор видит все типы заявок.

**Non-Goals:** заявки UPDATE, DELETION, UNBLOCK от продавца (кабинет продавца,
`add-seller-cabinet-ui`); блокировка модератором; уведомления в реальном
времени; моки seller-service для mock-режима (экраны открываются, запросы
падают с понятной ошибкой).

## Decisions

### D1. Сторы
- `useSellerApplicationStore`: `fetchCurrent()` (404 → `null`),
  `fetchHistory()`, `submitRegistration(data)`.
- `useModerationStore`: `fetchPending()`, `fetchApplication(id)`,
  `approve(id)`, `reject(id, comment)`, и то же для заявок магазинов.
  Без кэша: экраны модерации всегда читают свежие данные.

### D2. Ошибки seller-service — `utils/sellerApiError.js`
Поверх `getApiErrorMessage`: 403 на review → «Нельзя рассматривать собственную
заявку»; 409 — по известным текстам: `pending application` → «У вас уже есть
заявка на рассмотрении», `Inn [` → «Этот ИНН уже на проверке или принадлежит
продавцу», `already reviewed` → «Заявка уже рассмотрена»; иначе для формы — «Название, ИНН
или email уже используются», для модерации — «Заявку нельзя обработать:
данные конфликтуют». Тексты из spec `seller-onboarding` — контракт, поэтому
сравнение по подстроке допустимо; незнакомый текст дает общее сообщение.
*Альтернатива:* показывать текст сервера — английский и технический.

### D3. Проверки формы — `utils/sellerValidation.js`
Регулярные выражения из `SellerRegistrationRequest`: ИНН `^\d{10}$|^\d{12}$`,
телефон `^(\+7|8)\d{10}$`, счет `^\d{20}$`, email — простая проверка `x@y.z` и
длина до 100, название — после `trim` 1–50. Значения перед отправкой
обрезаются по краям. Те же функции переиспользует кабинет продавца (телефон и
email магазина).

### D4. Подписи — `utils/sellerLabels.js`
Типы и статусы заявок и статусы продавца и магазина на русском с цветами (по
образцу `productStatus.js`); незнакомое значение — как есть.

### D5. Маршруты и навигация
`/seller-application` — `ProtectedRoute requiredRole="USER" forbiddenRole="SELLER"`;
`/moderator/applications[/:id]`, `/moderator/store-changes[/:id]` —
`requiredRole="MODERATOR"`. В шапке «Модерация» (`FiShield`) при роли MODERATOR
или в mock-режиме; в профиле — карточка «Стать продавцом» при `isBuyer()`.
Переключение между очередями — вкладки на страницах модерации.

### D6. Отказ с причиной
Модальное окно `components/ui/ReasonDialog.jsx` (textarea, счетчик 0/500,
кнопка неактивна при пустом тексте). `ConfirmDialog` не подходит: в нем нет
поля ввода. Одобрение подтверждается существующим `ConfirmDialog` с
`confirmLabel="Одобрить"` (кнопка в нем красная; отдельный вариант цвета не
добавляется).

### D7. После одобрения REGISTRATION
Текст на странице заявителя: «Аккаунт продавца создан. На <email заявки>
отправлено письмо со ссылкой для установки пароля. Выйдите и войдите под этим
email, чтобы открыть кабинет продавца». Email берется из заявки.

## Risks / Trade-offs

- [Локально письмо установки пароля может не уйти: в realm нет SMTP] → В
  ручной проверке пароль аккаунту продавца задается в админке Keycloak;
  настройка SMTP realm на mailpit — отдельный вопрос.
- [409 с незнакомым текстом] → Общее сообщение; форма остается заполненной.
- [В карточке заявки на изменение магазина нет текущих данных магазина: `GET
  /stores/{id}` доступен только владельцу] → Показываются только новые
  значения и id магазина.
- [Подстроки текстов ошибок могут измениться в seller-service] → Тексты
  зафиксированы spec `seller-onboarding`; при изменении — общее сообщение, не
  поломка.

## Migration Plan

Только frontend, обычная сборка фронта. Порядок: после
`add-buyer-cart-orders-ui` (зависимость от `utils/apiError.js`). Откат —
предыдущий образ.
