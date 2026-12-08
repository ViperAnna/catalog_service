# Tasks

Тестовые классы не создаются и не меняются, `skipTests` user-service не
трогается. Проверка — сборка, ответ API и ручная проверка на http://localhost
под покупателем. Коммиты делает пользователь.

## 1. user-service

- [x] 1.1 `WishlistShortResponse`: поле `List<String> productIds`; в `getAllWishlistsByUser` заполнить копией `wishlist.getProductIds()` рядом с `productCount` (D1). Проверка: `mvn -q -f user-service/pom.xml package` (с `skipTests` по умолчанию) собирается; каталог в методе не вызывается (ревью)
- [x] 1.2 Пересобрать `docker compose up -d --build user-service`. Проверка: `GET /wishlists` под покупателем возвращает у списка с товаром `productCount` = 1 и `productIds` с id товара; в Zipkin у этого запроса нет вызова catalog-service

## 2. frontend

- [x] 2.1 `useWishlistStore`: `addProduct`/`removeProduct` обновляют `current` и перечитывают список через `fetchWishlists()` (D2); хелпер `hasProduct` (D3); `addProduct` при 409 перечитывает списки и пробрасывает ошибку с признаком «уже в списке» (D4). Проверка: сборка `npx vite build --mode docker`; ревью — в `wishlists` не попадает полный ответ
- [x] 2.2 `WishlistCard`: «Товаров: N» по `productCount`, «Список пуст» при 0, без превью товаров (D5). Проверка в браузере: список «На нг» показывает «Товаров: 1»
- [x] 2.3 `AddToWishlistButton` и окно выбора: отметка ♡ и списков по `productIds`, число товаров по `productCount`, сообщение «уже в списке» при 409 (D3, D4). Проверка в браузере: у товара из списка ♡ отмечена; добавление в другой список увеличивает число без перезагрузки; повторное добавление не дает ошибки

## 3. Интеграционная проверка

- [x] 3.1 `docker compose up -d --build front`; сценарий: добавить товар в список → карточка списка «Товаров: 1», ♡ отмечена в каталоге и на странице товара → убрать из списка → «Список пуст», ♡ не отмечена. Проверка: все шаги без перезагрузки страницы
- [x] 3.2 `openspec validate fix-wishlist-list-products --strict` проходит
