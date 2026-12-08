# Design

## Context

Мотивация — proposal.md, требования — specs `frontend-cart`, `frontend-orders`,
`access-control`. Ниже — текущее состояние frontend, которое определяет подход.

- React 18 + Vite, маршруты в `App.jsx`, состояние в zustand-сторах
  (`useWishlistStore` — образец: `ensure*` загружает один раз, мутации
  обновляют состояние), уведомления `react-hot-toast`, иконки `react-icons/fi`,
  диалог `components/ui/ConfirmDialog.jsx`, даты `utils/formatDate.js`
  (`formatMoscowDateTime`, ожидает `yyyy-MM-dd HH:mm:ss` в UTC — этот формат
  отдает order-service через `@JsonFormat`).
- `services/api/index.js` выбирает `realApi` (axios) или `mockApi` по
  `VITE_USE_MOCK`. Перехватчик ответа `realApi` превращает ошибку в
  `new Error(message)` — HTTP-код теряется.
- `realApi.get` склеивает одновременные GET-запросы по ключу `url`, не учитывая
  `config.params`: два запроса `/orders` с разными `params` получили бы один
  ответ.
- Покупатель определяется `useAuthStore.isBuyer()` (USER без SELLER);
  `ProtectedRoute` поддерживает `requiredRole` и `forbiddenRole`; шапка уже
  вычисляет `showBuyerLinks = !authEnabled || (authenticated && isBuyer())`.
- `AddToWishlistButton` — образец кнопки для карточки внутри `<Link>`:
  `preventDefault` + `stopPropagation`, варианты `icon` и `full`.
- Ответ order-service: тексты ошибок технические и на английском
  (`Product [..] is already in the cart. Use PUT ...`). `PUT /cart/items`
  возвращает только `{productId, quantity}`. `itemsCount` — число позиций.
- Товар в ответе списка желаний (`ProductResponse` user-service) не содержит
  `status`.

## Goals / Non-Goals

**Goals:**
- Минимум новых сущностей: два стора, три страницы, одна кнопка, один util.
- Цены и суммы всегда берутся из ответа сервера.
- Существующие экраны и их обработка ошибок работают как раньше.

**Non-Goals:**
- Оптимистичные обновления, синхронизация корзины между вкладками.
- Выбор количества при добавлении (всегда 1, дальше — на странице корзины).
- Изменение склейки GET-запросов в `realApi` для остального приложения.
- Тесты frontend: в проекте нет тестовой инфраструктуры frontend.

## Decisions

### D1. HTTP-код в ошибке API
Перехватчик `realApi` по-прежнему отклоняет промис `Error` с тем же `message`,
но добавляет поля `status` (`error.response?.status`, `undefined` при ошибке
сети) и `data` (тело ответа). Существующий код читает только `message` и не
меняется.
*Альтернатива:* отклонять исходной ошибкой axios — сломало бы места, которые
показывают `e.message`.

### D2. Русские сообщения по коду — `utils/apiError.js`
`getApiErrorMessage(error, overrides)` возвращает текст по `error.status`:
`overrides[status]` → общий словарь (503 — «Каталог временно недоступен,
повторите позже», 401/403 — «Нет доступа», нет кода — «Нет связи с сервером»,
иное — «Произошла ошибка, попробуйте еще раз»). Текст сервера не показывается:
он технический и на английском.
*Альтернатива:* разбирать текст сервера, чтобы различить причины 409, — хрупко.
Причины 409 различаются состоянием (D5).

### D3. Сторы
- `useCartStore`: `cart` (`{items, total, itemsCount}`), `loading`, `error`,
  `loaded`; `ensureCart()` (один раз), `fetchCart()`, `addItem(productId)`,
  `setQuantity(productId, q)`, `removeItem(productId)`, `clearCart()`,
  `checkout()` → `OrderResponse`. После каждой мутации —
  `fetchCart()`: суммы нужны с сервера, а `PUT` их не возвращает.
  `pending` — множество `productId` с выполняющимся запросом, для блокировки
  кнопок позиции; `checkingOut` — флаг оформления.
- `useOrderStore`: без кэша — `fetchOrders(page)`, `fetchOrder(id)`,
  `cancelOrder(id)`. Состояние экрана (список, загрузка, ошибка) хранит
  страница: заказы не нужны другим компонентам.
- Оформление заказа в `useCartStore`, а не в `useOrderStore`: оно меняет
  корзину и счетчик.
*Альтернатива:* React Query — новая зависимость ради трех экранов.

### D4. Параметры запроса в URL
GET-запросы заказов строятся строкой: `/orders?page=${p}&size=20&sort=createdAt,desc`,
`config.params` не используется. Так склейка по `url` в `realApi.get` остается
корректной без ее изменения.

### D5. Кнопка «В корзину» — `components/AddToCartButton.jsx`
Пропсы: `productId`, `status` (необязателен), `variant` (`icon` | `full`).
Не показывается, если не покупатель (`showBuyer` как в шапке: mock-режим или
`authenticated && isBuyer()`) или передан `status` и он не `ACTIVE`; в списке
желаний `status` не передается (в ответе его нет), недоступность покажет 404.
Если `productId` есть в `cart.items` — ссылка «В корзине» на `/cart`. На 409
кнопка вызывает `fetchCart()`: если товар появился в корзине — молча
показывает ссылку, иначе — сообщение о лимите или занятой корзине. Размещение:
страница товара — рядом с `AddToWishlistButton variant="full"`; карточка
каталога — в нижней строке рядом с ценой; `WishlistDetailPage` — в карточке
товара под ценой.

### D6. Загрузка корзины для счетчика
`Header` при `showBuyer` вызывает `ensureCart()` (как `AddToWishlistButton`
вызывает `ensureWishlists`). Ошибка загрузки сохраняется в `error` стора и не
показывается тостом: счетчик просто скрыт. Отдельный сброс при выходе не
нужен: `keycloak.logout` уводит браузер на Keycloak, и состояние сторов
пропадает вместе со страницей.

### D7. Маршруты и шапка
`/cart`, `/orders`, `/orders/:id` — через
`<ProtectedRoute requiredRole="USER" forbiddenRole="SELLER">`, как
`/wishlists`. В шапке: «Мои заказы» (`FiPackage`) добавляется в `navLinks` при
`showBuyerLinks`; иконка корзины (`FiShoppingCart`) со счетчиком — в правой
части перед профилем, при `showBuyerLinks`.

### D8. Страница заказов и пагинация
Номер страницы — `useSearchParams` (`?page=`, от 0). `Pagination.jsx` получает
необязательный проп `itemLabel` (по умолчанию «товаров») — сейчас подпись
«Показано X–Y из N товаров» зашита. Остальные пропсы совпадают с `PageResponse`.

### D9. Номер заказа
Показывается первые 8 символов UUID в верхнем регистре (`№ 3F2A9C1B`), полный
UUID — в `title` и в адресе. Отдельного номера заказа в API нет.

### D10. Mock-режим
`mockApi` получает обработчики `/cart`, `/cart/items`, `/orders` поверх
`localStorage` (ключи `mock_cart`, `mock_orders`), товары и цены — из
`mockData.products` (`ACTIVE` — доступен). Ошибки бросаются как `Error` с
`status` (D1): 409 — товар уже в корзине, пустая корзина, повторная отмена;
404 — нет товара или заказа. Задержка ответов моков корзины — 300 мс, а не
2000 мс, как у каталога: экраны с частыми мутациями иначе непригодны.
Оформление в моке копирует позиции в заказ со статусом `CREATED`.

### D11. Отображение
Статусы — `utils/orderStatus.js` (подпись и цвет, по образцу
`productStatus.js`). Суммы — `Number(x).toLocaleString('ru-RU')` + « ₽», как в
карточке товара. Даты — `formatMoscowDateTime(value, 'DD.MM.YYYY HH:mm')`.

## Risks / Trade-offs

- [Повторный `GET /cart` после каждой мутации обращается к catalog-service] →
  Приемлемо для MVP (до 50 позиций, один batch-запрос `by-ids`); при
  необходимости — отдельный change с возвратом корзины из мутаций.
- [Даты в московском времени корректны, только если order-service пишет время
  в UTC (`Clock.systemDefaultZone()`, в контейнере — UTC)] → То же допущение уже
  действует для дат каталога; при запуске order-service вне Docker с другой
  зоной время сместится — отмечается при ручной проверке.
- [409 при добавлении не различает «лимит» и «корзина занята»] → Одно общее
  сообщение с советом повторить; «уже в корзине» распознается по корзине (D5).
- [Счетчик может устареть, если корзину меняли в другой вкладке] → Страница
  `/cart` всегда перечитывает корзину при открытии.
- [Кнопка в списке желаний видна и для неактивных товаров] → 404 с понятным
  сообщением; добавление `status` в ответ списка желаний — вне объема.
- [`frontend/.env.docker` закрыт `.gitignore`] → Не влияет на этот change;
  нужен только для локального входа.

## Migration Plan

Только frontend. Деплой — обычная сборка фронта (Jenkins, `BUILD_MODE=prod`).
Порядок: order-service и маршрут gateway уже развернуты (change
`add-order-service`); на стенде без order-service экраны корзины покажут ошибку
загрузки, остальное приложение работает. Откат — предыдущий образ фронта.
