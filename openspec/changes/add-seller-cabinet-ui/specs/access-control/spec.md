# Spec Delta

## ADDED Requirements

### Requirement: Frontend seller cabinet visibility
frontend SHALL показывать кабинет продавца и создание товара только роли
SELLER по `keycloak.hasRealmRole`. Скрытие во frontend SHALL NOT заменять
проверки роли, владения магазином и статусов в seller-service и
catalog-service. Если аутентификация выключена (mock-режим), кабинет SHALL быть
доступен.

#### Scenario: Создание товара в обход frontend
- **WHEN** пользователь с ролью ADMIN без SELLER отправляет `POST /products`
- **THEN** catalog-service отвечает 403
