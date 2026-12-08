# Design

## Context

Мотивация — proposal.md, требования — specs. Текущее состояние и зависимости:

- seller-service: `SellerResponse` — `id, type, sellerStatus (ACTIVE|BLOCKED),
  moderatorComment, createdAt`; `StoreResponse` — `id, sellerId, storeName,
  description, email, phoneNumber, status (ACTIVE|BLOCKED), sellerStatus,
  createdAt, updatedAt`; `StoreChangeRequestResponse`. `POST /stores` и `PUT
  /stores/{id}` — JSON `{storeName, description, email, phoneNumber}` (в PUT
  обязателен только storeName, результат — заявка PENDING). `PUT
  /seller-applications/update` принимает **параметры формы** (`@ModelAttribute`)
  `phoneNumber`, `email`, `paymentAccount`; `DELETE /deletion` и `POST /unblock`
  — JSON `{reason}`.
- catalog-service: `GET /products/stores/{storeId}/products` — массив товаров
  (без пагинации, роль SELLER + владение); `POST /products` — multipart с
  `storeId`; изменения товара отклоняются 409 при не-ACTIVE магазине или
  продавце.
- frontend: `CreateProductModal`/`ProductForm` (создают товар через
  `useStore.createProduct`, без `storeId`); после
  `add-role-based-catalog-actions` — `useSellerStoresStore` и скрытые кнопки
  каталога; после `add-seller-application-ui` — `sellerValidation`,
  `sellerLabels`, `sellerApiError`, `ReasonDialog`.

## Goals / Non-Goals

**Goals:** все действия продавца из UI; переиспользование формы товара и
утилит; статусы блокировки отражены до запроса.

**Non-Goals:** пагинация товаров магазина (API ее не дает); массовые операции;
статистика продаж и заказы продавца (нет API); моки для mock-режима.

## Decisions

### D1. Структура кабинета
`/seller` — одна страница с блоками: «Продавец» (статус, заявки), «Магазины»
(список, создание). `/seller/stores/:id` — магазин: данные, изменение, история
заявок, товары, «Добавить товар», удаление. Вкладки не нужны: объем небольшой.

### D2. Сторы
- `useSellerStore`: `fetchMe()`, `fetchCurrentApplication()` (404 → `null`),
  `fetchHistory()`, `submitUpdate(form)`, `submitDeletion(reason)`,
  `submitUnblock(reason)`.
- `useSellerStoresStore` (из `add-role-based-catalog-actions`) дополняется:
  `createStore`, `updateStore` (возвращает заявку), `deleteStore`,
  `fetchStore(id)`, `fetchChangeRequests(id)`, `fetchStoreProducts(id)`. После
  создания и удаления — `fetchStores()`, чтобы права на страницах товаров
  обновились.

### D3. Заявка на изменение данных — form-data
`PUT /seller-applications/update` отправляется как
`application/x-www-form-urlencoded` (`URLSearchParams`), потому что контроллер
читает `@ModelAttribute`. Пустой email не передается.
*Альтернатива:* JSON — поля не будут прочитаны, сервер вернет 400.

### D4. Форма товара с `storeId`
`CreateProductModal` и `ProductForm` получают необязательные пропсы `storeId` и
`onCreated`. При наличии `storeId` форма добавляет `fd.append('storeId', ...)`,
после успеха вызывает `onCreated` вместо обновления общего каталога. Без
`storeId` форма не используется (кнопка каталога убрана).
*Альтернатива:* новая форма — дублирование 400 строк с изображениями и
характеристиками.

### D5. Блокировки до запроса
Кнопки создания, изменения и удаления магазина и «Добавить товар» неактивны,
если `seller.sellerStatus !== 'ACTIVE'` или `store.status !== 'ACTIVE'`
(`store.sellerStatus` — из ответа магазина), с подсказкой причины. Сервер
остается источником истины: 409 обрабатывается сообщением.

### D6. Подтверждения
Удаление магазина — `ConfirmDialog` с предупреждением о товарах. Заявка на
удаление аккаунта продавца — `ReasonDialog` с предупреждением, что после
одобрения магазины, товары и аккаунт продавца будут удалены. Разблокировка —
`ReasonDialog`.

### D7. Навигация
«Кабинет продавца» (`FiBriefcase`) в шапке при роли SELLER или в mock-режиме.
На странице товара владельца — ссылка «К магазину» не добавляется (вне объема).

## Risks / Trade-offs

- [Магазин с большим числом товаров — один длинный список] → API без
  пагинации; при росте — отдельный change с пагинацией в catalog-service.
- [Удаление магазина удаляет товары асинхронно (событие STORE_PURGED)] →
  Сразу после удаления товары еще видны в каталоге несколько секунд;
  сообщение после удаления это поясняет.
- [Продавец со старой схемой ролей USER+SELLER] → Видит и кабинет, и экраны
  покупателя по их правилам; вишлисты и корзина скрыты по `isBuyer()`.

## Migration Plan

Только frontend. Порядок реализации: `add-buyer-cart-orders-ui` →
`add-role-based-catalog-actions` → `add-seller-application-ui` → этот change.
Откат — предыдущий образ фронта.
