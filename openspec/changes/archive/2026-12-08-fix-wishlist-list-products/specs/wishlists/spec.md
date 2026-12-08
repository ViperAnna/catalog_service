# Spec Delta

## MODIFIED Requirements

### Requirement: Wishlist listing
user-service SHALL возвращать по `GET /wishlists` все вишлисты текущего
пользователя в виде `{id, name, productCount, productIds, createdAt,
updatedAt}`, где productIds — идентификаторы товаров, сохраненные в вишлисте, а
productCount — их число. Для списка SHALL NOT вызываться catalog-service,
порядок списка и порядок productIds SHALL NOT быть определены. productCount и
productIds SHALL учитывать сохраненные id недоступных товаров и SHALL NOT
учитывать id товаров, удаленных из вишлиста по событию PRODUCT_DELETED.

#### Scenario: Пустой список
- **WHEN** у пользователя нет вишлистов
- **THEN** ответ 200 с пустым списком

#### Scenario: Удаленный из каталога товар
- **WHEN** товар из вишлиста удален в catalog-service, и user-service обработал PRODUCT_DELETED
- **THEN** этот id не учитывается в productCount и отсутствует в productIds

#### Scenario: Недоступный товар
- **WHEN** товар из вишлиста недоступен (DRAFT, архив, блокировка магазина или продавца), но не удален
- **THEN** его id учитывается в productCount и присутствует в productIds

#### Scenario: Состав вишлиста в списке
- **WHEN** в вишлисте сохранены два товара, и пользователь вызывает `GET /wishlists`
- **THEN** у этого вишлиста productCount = 2, productIds содержит оба id, catalog-service не вызывается

#### Scenario: Пустой вишлист
- **WHEN** в вишлисте нет товаров
- **THEN** productCount = 0 и productIds — пустой список
