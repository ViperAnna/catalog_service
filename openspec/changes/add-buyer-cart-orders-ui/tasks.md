# Tasks

Меняется только `frontend/src`. Тестовой инфраструктуры frontend в проекте нет,
поэтому задачи проверяются сборкой (`npx vite build --mode docker` в
`frontend/`, без ошибок) и ручной проверкой в браузере на локальном стенде
(http://localhost, вход `smoke-user`) или в mock-режиме (`npm run dev:mock`).
Коммиты делает пользователь.

## 1. Основа: ошибки API, утилиты, сторы

- [x] 1.1 `services/api/realApi.js`: перехватчик добавляет к `Error` поля `status` и `data`, `message` прежний (D1). Проверка: сборка проходит; `git grep -n "e.message\|err.message" frontend/src` — существующие места не менялись; в консоли браузера ошибка 404 каталога показывает прежний текст
- [x] 1.2 `utils/apiError.js` — `getApiErrorMessage(error, overrides)` со словарем по коду (D2). Проверка (ревью): нет обращения к тексту сервера; для ошибки без `status` возвращается «Нет связи с сервером»
- [x] 1.3 `utils/orderStatus.js` — подписи и цвета `CREATED`/`CANCELLED`, неизвестный статус как есть (D11, spec `frontend-orders` Order status and date display). Проверка (ревью): по образцу `productStatus.js`
- [x] 1.4 `store/useCartStore.js` по D3: `ensureCart`, `fetchCart`, `addItem`, `setQuantity`, `removeItem`, `clearCart`, `checkout`, `pending`, `checkingOut`; после мутации — `fetchCart()`. Проверка: сборка проходит; ревью — суммы нигде не вычисляются на клиенте
- [x] 1.5 `store/useOrderStore.js` по D3/D4: `fetchOrders(page)` с запросом `/orders?page=&size=20&sort=createdAt,desc` строкой, `fetchOrder(id)`, `cancelOrder(id)`. Проверка (ревью): `config.params` не используется

## 2. Корзина: кнопка, шапка, маршруты

- [x] 2.1 `components/AddToCartButton.jsx` по D5 (варианты `icon`/`full`, `status`, ссылка «В корзине», обработка 409/404/503 с тостами через `getApiErrorMessage`, `preventDefault`/`stopPropagation`). Проверка: сборка; ревью по spec `frontend-cart` Adding product to cart
- [x] 2.2 Разместить кнопку: страница товара (`ProductPage/components/ProductCard/index.jsx`, рядом с `AddToWishlistButton variant="full"`, `status={product.status}`), карточка каталога (`ProductsPage/components/ProductCard.jsx`, рядом с ценой), `WishlistDetailPage` (без `status`). Проверка в браузере: покупатель видит кнопку у `ACTIVE`-товара и не видит у `INACTIVE`; клик в карточке не открывает товар; повторно открытый товар показывает «В корзине»
- [x] 2.3 `Header.jsx`: `ensureCart()` при `showBuyerLinks`, иконка `FiShoppingCart` со счетчиком `itemsCount` (скрыт при 0 и при ошибке), ссылка «Мои заказы» (`FiPackage`) в `navLinks`, в т.ч. в мобильном меню (D6, D7). Проверка в браузере: счетчик меняется после добавления без перезагрузки; у аккаунта продавца иконки и ссылки нет
- [x] 2.4 `App.jsx`: маршруты `/cart`, `/orders`, `/orders/:id` через `ProtectedRoute requiredRole="USER" forbiddenRole="SELLER"` (D7). Проверка в браузере: без входа `/cart` ведет на Keycloak; аккаунт продавца видит «Недоступно»

## 3. Страница корзины

- [x] 3.1 `pages/CartPage`: загрузка `fetchCart()` при открытии, состояния загрузки, ошибки с «Повторить», пустой корзины со ссылкой на каталог (spec Cart page contents, Cart error messages). Проверка в браузере: пустая корзина; остановленный catalog-service (`docker stop catalog-service`) → сообщение 503 и «Повторить», после `docker start` — корзина загружается
- [x] 3.2 Позиции: название-ссылка, цена, −/+ 1–99 с блокировкой на время запроса, сумма позиции, удаление; недоступные позиции отдельно с пометкой «Товар недоступен»; итог `total`; `storeId` не выводится (spec Changing quantity, Unavailable cart items display, Removing items). Проверка в браузере: «+» обновляет сумму и итог по ответу сервера; «−» неактивна при 1
- [x] 3.3 «Очистить корзину» через `ConfirmDialog`; «Оформить заказ» с блокировкой при пустой корзине, недоступных позициях и во время запроса, подсказкой причины, переходом на `/orders/{id}` после 201 и обработкой 409/503 (spec Checkout from cart page). Проверка в браузере: оформление открывает страницу заказа и скрывает счетчик; отказ в диалоге очистки не отправляет запрос (вкладка Network)

## 4. Страницы заказов

- [x] 4.1 `Pagination.jsx`: необязательный проп `itemLabel` (по умолчанию «товаров») (D8). Проверка: каталог показывает прежнюю подпись «… товаров»
- [x] 4.2 `pages/OrdersPage`: список (номер по D9, дата `DD.MM.YYYY HH:mm` МСК, статус, позиций, сумма), `?page=` через `useSearchParams`, пагинация с `itemLabel="заказов"`, пустое состояние, ошибка с «Повторить» (spec Order history page, Order error messages). Проверка в браузере: новый заказ — первым; возврат со страницы заказа сохраняет страницу
- [x] 4.3 `pages/OrderDetailPage`: позиции из снимка (название, артикул, цена, количество, сумма), итог, даты оформления и отмены; 404/400 → «Заказ не найден» со ссылкой на `/orders` (spec Order detail page). Проверка в браузере: открыть `/orders/00000000-0000-0000-0000-000000000000` → «Заказ не найден»; `/orders/abc` → то же
- [x] 4.4 Отмена: кнопка только для `CREATED`, `ConfirmDialog`, блокировка на время запроса, обновление заказа по ответу, 409 → перечитать заказ и сообщение (spec Order cancellation). Проверка в браузере: после отмены статус «Отменен», кнопки нет; письмо об отмене в Mailpit (http://localhost:8025)

## 5. Mock-режим

- [x] 5.1 `services/api/mockApi.js`: обработчики `GET/DELETE /cart`, `POST /cart/items`, `PUT/DELETE /cart/items/{id}`, `POST/GET /orders`, `GET /orders/{id}`, `POST /orders/{id}/cancel` на `localStorage` (`mock_cart`, `mock_orders`), ошибки с `status`, задержка 300 мс (D10, specs Mock-mode cart, Mock-mode orders). Проверка: `npm run dev:mock` — добавить товар, изменить количество, оформить, отменить, повторная отмена дает сообщение 409; корзина сохраняется после перезагрузки

## 6. Интеграционная проверка

- [ ] 6.1 Сборка образа: `docker compose up -d --build front`, затем сценарий на http://localhost под `smoke-user`: каталог → «В корзину» у двух товаров → `/cart` → изменить количество → оформить → `/orders` → открыть заказ → отменить. Проверка: все шаги проходят, в Zipkin есть трасса `POST /orders` через gateway → order-service → catalog-service, в Mailpit письма об оформлении и отмене
- [ ] 6.2 Недоступный товар: перевести товар в корзине в `INACTIVE` (от продавца или через API), открыть `/cart`. Проверка: позиция помечена «Товар недоступен», «Оформить заказ» неактивна с подсказкой; после удаления позиции оформление доступно
- [ ] 6.3 Роли: войти аккаунтом продавца (только SELLER). Проверка: нет кнопок «В корзину», иконки корзины и «Мои заказы»; `/cart` и `/orders` показывают «Недоступно»
- [x] 6.4 `openspec validate add-buyer-cart-orders-ui --strict` проходит
