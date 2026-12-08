# Design

## Context

Мотивация — proposal.md, требования — specs `wishlists` (MODIFIED `Wishlist
listing`) и `frontend-wishlists`. Текущее состояние:

- user-service: `getAllWishlistsByUser` строит `WishlistShortResponse {id, name,
  productCount, createdAt, updatedAt}` через `WishlistMapper.toShortDTO` и
  `setProductCount(wishlist.getProductIds().size())`. `Wishlist.productIds` —
  `Set<String>` (`@ElementCollection`, таблица `wishlist_products`), каталог не
  вызывается.
- `GET /wishlists/{id}`, `POST/DELETE /wishlists/{id}/products/{pid}` возвращают
  полный `WishlistResponse {id, name, products, ...}`; products собираются из
  каталога и не содержат недоступных товаров.
- frontend: `useWishlistStore.wishlists` хранит краткие ответы, но
  `addProduct`/`removeProduct` подменяют элемент списка полным ответом, а
  `WishlistCard` и `AddToWishlistButton` читают `products`, которого в краткой
  форме нет.
- 409 при добавлении бывает в двух случаях: товар уже в вишлисте
  (`Product with id [..] already exists in wishlist.`) и лимит 200 товаров.

## Goals / Non-Goals

**Goals:** верное число товаров и отметка ♡ без запросов к каталогу; список в
сторе всегда в одной (краткой) форме.

**Non-Goals:** превью названий товаров в карточке списка (нужен каталог —
полный состав на странице списка); изменение `GET /wishlists/{id}` и ответов
мутаций; тестовые классы user-service.

## Decisions

### D1. `productIds` в кратком ответе
Поле `List<String> productIds` в `WishlistShortResponse`, заполняется в
`getAllWishlistsByUser` копией `wishlist.getProductIds()` рядом с
`productCount` (обе величины из одного набора — не расходятся). Порядок не
определен (набор — `Set`).
*Альтернатива:* автоматическое отображение MapStruct — работает, но неявно;
явное присваивание рядом с productCount нагляднее и не зависит от генерации.

### D2. Стор держит только краткую форму
`addProduct` и `removeProduct` обновляют `current` (страница списка) полным
ответом, как сейчас, а список вишлистов перечитывают через `fetchWishlists()`
вместо подмены элемента полным ответом. `GET /wishlists` не ходит в каталог,
поэтому повторный запрос дешевый.
*Альтернатива:* локально менять `productIds`/`productCount` — быстрее, но
дублирует серверную логику и расходится при параллельных изменениях.

### D3. Принадлежность товара
Хелпер `hasProduct(wishlist, productId)` — `productIds` содержит id (сравнение
строк). Используется в окне выбора и в `AddToWishlistButton` (отметка ♡).
Число товаров в окне и карточке — `productCount ?? 0`.

### D4. 409 при добавлении
После 409 стор перечитывает списки. Если товар теперь есть в этом вишлисте —
сообщение «Товар уже в списке «…»» (info, не ошибка); иначе — «В списке не
больше 200 товаров».

### D5. Карточка списка
`WishlistCard` показывает «Товаров: N» по `productCount` и «Список пуст» при
0; блок превью товаров удаляется.

## Risks / Trade-offs

- [productIds содержит id недоступных товаров, а страница списка их не
  показывает] → Число в карточке может быть больше видимых на странице; так
  уже ведет себя productCount (spec, OBS-05). ♡ отмечена и для такого товара —
  это верно: id сохранен.
- [Размер ответа растет на id товаров (до 20 списков × 200 id)] → До ~4000
  коротких строк; приемлемо.
- [Новый frontend со старым user-service] → `productIds` нет: ♡ не
  отмечается (как сейчас), число товаров корректно по productCount.

## Migration Plan

Пересобрать user-service и frontend (локально `docker compose up -d --build
user-service front`). Порядок не важен (proposal.md Impact). Откат — прежние
образы; новое поле игнорируется старым frontend.
