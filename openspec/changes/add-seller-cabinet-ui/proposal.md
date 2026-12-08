# Proposal

## Why

Аккаунт продавца (роль SELLER) не имеет во frontend ни одного экрана: магазины,
их товары и заявки продавца доступны только через Postman. Создать товар через
UI нельзя никому: товар создает только продавец в своем магазине, а форма
каталога не передает обязательный `storeId` (решение по 403 у ADMIN —
оставить правило «товары создает только продавец»).

## What Changes

- Кабинет продавца `/seller` (только роль SELLER), ссылка «Кабинет продавца» в
  шапке:
  - данные продавца (`GET /sellers/me`): статус (активен/заблокирован),
    комментарий модератора; при блокировке — предупреждение, какие действия
    недоступны;
  - мои магазины (`GET /stores`): создание (`POST /stores`), изменение через
    заявку на модерацию (`PUT /stores/{id}` → заявка PENDING), история заявок
    магазина (`GET /stores/{id}/change-requests`), удаление с подтверждением
    (`DELETE /stores/{id}`);
  - страница магазина `/seller/stores/:id`: данные, статус, товары магазина
    (`GET /products/stores/{id}/products`) и кнопка «Добавить товар», которая
    открывает существующую форму товара с `storeId` этого магазина;
  - заявки продавца: изменение данных (`PUT /seller-applications/update`),
    удаление аккаунта продавца (`DELETE /seller-applications/deletion` с
    причиной), разблокировка (`POST /seller-applications/unblock` с причиной,
    только при блокировке); последняя заявка и история.
- Действия, запрещенные сервисами для заблокированного продавца или магазина,
  во frontend скрыты или неактивны с пояснением.
- Редактирование и удаление товара остаются на странице товара (видимость — по
  change `add-role-based-catalog-actions`).

Бэкенд не меняется.

## Capabilities

### New Capabilities
- `frontend-seller-cabinet`: экраны кабинета продавца — данные продавца,
  магазины, товары магазина и создание товара, заявки продавца.

### Modified Capabilities
- `access-control`: добавляется требование `Frontend seller cabinet visibility`
  — кабинет продавца во frontend доступен только роли SELLER.

## Impact

- Код: `frontend/src` — страницы `SellerCabinetPage`, `SellerStorePage`,
  компоненты формы магазина и заявок продавца, `store/useSellerStore.js`
  (продавец и заявки); расширение `useSellerStoresStore` (создание, изменение,
  удаление, заявки магазина); `ProductForm`/`CreateProductModal` получают
  `storeId`; изменения `App.jsx`, `Header.jsx`.
- Зависимости: `add-role-based-catalog-actions` (`useSellerStoresStore`,
  убранная кнопка каталога), `add-seller-application-ui`
  (`sellerValidation`, `sellerLabels`, `sellerApiError`, `ReasonDialog`),
  `add-buyer-cart-orders-ui` (`apiError`). Реализуется последним.
- API: существующие эндпоинты seller-service и catalog-service через gateway.
