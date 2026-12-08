# Spec Delta

## ADDED Requirements

### Requirement: Frontend buyer-only cart and orders
frontend SHALL показывать элементы корзины и заказов (кнопку «В корзину»,
иконку корзины, ссылку «Мои заказы») и открывать маршруты `/cart`, `/orders`,
`/orders/:id` только пользователям с realm-ролью USER без роли SELLER по
`keycloak.hasRealmRole` — по тому же правилу, что и списки желаний. Проверки
frontend SHALL NOT заменять проверку роли USER в order-service. Если
аутентификация выключена (mock-режим), эти элементы SHALL показываться.

#### Scenario: Продавец с ролями USER и SELLER
- **WHEN** пользователь с ролями USER и SELLER открывает `/orders`
- **THEN** frontend показывает сообщение, что страница недоступна для аккаунта с ролью SELLER

#### Scenario: Прямой запрос без роли
- **WHEN** аккаунт продавца с ролью SELLER без USER вызывает `GET /cart` в обход frontend
- **THEN** order-service отвечает 403
