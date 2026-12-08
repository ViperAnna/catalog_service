# Proposal

## Why

`GET /wishlists` по spec `wishlists` возвращает краткую форму `{id, name,
productCount, createdAt, updatedAt}` без товаров, а frontend читает из нее
`products`. Поэтому на странице «Списки желаний» каждый список показан как
«Список пуст», кнопка ♡ не отмечает товар, который уже в списке, а повторное
добавление заканчивается ответом 409. Чтобы показать принадлежность товара
спискам, frontend нужны id товаров списка без обращения к каталогу.

## What Changes

- user-service: краткий ответ `GET /wishlists` дополняется полем `productIds` —
  id товаров, сохраненных в вишлисте (те же id, что считает productCount).
  Каталог для списка по-прежнему не вызывается. Изменение обратно совместимо:
  поле только добавляется.
- frontend:
  - карточка списка показывает число товаров из `productCount` вместо подсчета
    по `products`; превью названий товаров в карточке убирается (в краткой
    форме их нет, полный состав — на странице списка);
  - кнопка ♡ и окно выбора списков определяют, в каких списках уже лежит товар,
    по `productIds`;
  - после добавления и удаления товара список вишлистов перечитывается, чтобы
    `productIds` и `productCount` были актуальны;
  - ответ 409 при добавлении (товар уже в списке) перечитывает списки и
    показывает, что товар уже там, вместо ошибки.

## Capabilities

### New Capabilities
- `frontend-wishlists`: показ вишлистов во frontend — число товаров в карточке
  списка и отметка товара, уже добавленного в списки.

### Modified Capabilities
- `wishlists`: требование `Wishlist listing` — ответ `GET /wishlists`
  дополняется полем `productIds`.

## Impact

- user-service: `WishlistShortResponse` (поле `productIds`),
  `WishlistMapper.toShortDTO` или `WishlistServiceImpl.getAllWishlistsByUser`.
  Тестовые классы не меняются (их нет для этого DTO; `skipTests` не трогается).
- frontend: `pages/WishlistsPage/components/WishlistCard.jsx`,
  `components/AddToWishlistButton.jsx`, `store/useWishlistStore.js`.
- API: обратно совместимое добавление поля; других потребителей
  `GET /wishlists`, кроме frontend, нет.
- Деплой: user-service и frontend; порядок не важен (старый frontend
  игнорирует новое поле, новый frontend без поля показывает число товаров и
  неотмеченную ♡, как сейчас).
