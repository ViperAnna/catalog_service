# Spec Delta

## ADDED Requirements

### Requirement: Frontend onboarding and moderation visibility
frontend SHALL показывать экран заявки на продавца только роли USER без SELLER,
а экраны модерации — только роли MODERATOR, по `keycloak.hasRealmRole`. Скрытие
во frontend SHALL NOT заменять проверки ролей в seller-service. Если
аутентификация выключена (mock-режим), экраны SHALL быть доступны.

#### Scenario: Запрос модерации в обход frontend
- **WHEN** пользователь с ролью USER вызывает `GET /moderator/seller-applications/pending`
- **THEN** seller-service отвечает 403
