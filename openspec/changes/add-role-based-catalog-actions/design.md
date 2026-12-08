# Design

## Context

Мотивация — proposal.md, требования — specs. Текущее состояние:

- `useAuthStore.hasRole(role)` (по `keycloak.hasRealmRole`) и `authEnabled`
  уже используются в шапке для ссылок администратора.
- Кнопки рисуют `HomePage/index.jsx` («Добавить категорию»),
  `CategoryCard/index.jsx` (`CategoryActionButtons`),
  `ProductsPage/index.jsx` («Добавить товар» + `CreateProductModal`),
  `ProductCard/index.jsx` страницы товара (`ProductActionButtons`). Режимы
  редактирования (редакторы изображений, статуса, полей) включаются только
  через эти кнопки, поэтому достаточно скрыть сами кнопки.
- Ответ товара содержит `storeId` (change `add-order-service`, D3). Магазины
  продавца — `GET /stores` (роль SELLER, только свои).

## Goals / Non-Goals

**Goals:** одно правило показа для всех экранов каталога; без новых запросов
для ролей, которым они не нужны.

**Non-Goals:** удаление кода `CreateProductModal` (переиспользуется в
`add-seller-cabinet-ui`); скрытие товаров не в статусе `ACTIVE` из публичного
каталога (поведение API, отдельный вопрос).

## Decisions

### D1. Хук `useCatalogPermissions`
`hooks/useCatalogPermissions.js` возвращает `canManageCategories`
(`!authEnabled || (authenticated && hasRole('ADMIN'))`) и
`canManageProduct(product)` (`!authEnabled ||` SELLER и `product.storeId` среди
id магазинов). Экраны не повторяют условия.
*Альтернатива:* условия в каждом компоненте — расхождения между экранами.

### D2. Магазины продавца — `store/useSellerStoresStore.js`
`stores`, `loaded`, `error`, `ensureStores()` (один раз, только при роли
SELLER), `fetchStores()`. Ошибка не показывается: кнопки просто скрыты (spec).
Стор переиспользует кабинет продавца (`add-seller-cabinet-ui`), который после
создания и удаления магазина вызывает `fetchStores()`.
*Альтернатива:* `GET /stores/{storeId}` на странице товара — лишний запрос на
каждый товар и 404 в логах seller-service для чужих товаров.

### D3. Сравнение id
`storeId` товара и `id` магазина сравниваются как строки: в Mongo-ответе
catalog-service `storeId` — число, но формат не зафиксирован в спеке frontend.

### D4. Публичный каталог без создания
Из `ProductsPage` убираются кнопка и `CreateProductModal`; `EmptyState` теряет
подсказку про кнопку. Сама модалка и форма остаются в коде для кабинета.

## Risks / Trade-offs

- [Роль SELLER назначена, а магазинов нет или `GET /stores` недоступен] →
  Кнопки скрыты; продавец управляет товарами из кабинета.
- [Сразу после создания магазина список устарел] → Кабинет обновляет стор
  (`add-seller-cabinet-ui`); страница товара читает стор при открытии.
- [До реализации `add-seller-cabinet-ui` создать товар через UI нельзя] → Так
  было и раньше: форма без `storeId` всегда получала ошибку.

## Migration Plan

Только frontend, обычная сборка фронта. Откат — предыдущий образ.
