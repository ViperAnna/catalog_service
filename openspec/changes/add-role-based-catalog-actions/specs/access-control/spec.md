# Spec Delta

## ADDED Requirements

### Requirement: Frontend catalog actions by role
frontend SHALL показывать действия изменения категорий только роли ADMIN, а
действия изменения товара — только роли SELLER для товаров своих магазинов, по
`keycloak.hasRealmRole` и списку магазинов продавца. Скрытие во frontend SHALL
NOT заменять проверки ролей и владения в catalog-service. Если аутентификация
выключена (mock-режим), действия SHALL показываться.

#### Scenario: Запрос в обход frontend
- **WHEN** пользователь с ролью USER отправляет `POST /categories` напрямую
- **THEN** catalog-service отвечает 403
