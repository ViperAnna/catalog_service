# Tasks

Меняется только `frontend/src`. Проверка: сборка `npx vite build --mode docker`
в `frontend/` без ошибок и ручная проверка на http://localhost под ролями ADMIN,
USER, SELLER и без входа. Коммиты делает пользователь.

## 1. Права

- [x] 1.1 `store/useSellerStoresStore.js` по D2 (`ensureStores` только при роли SELLER, ошибка без тоста). Проверка: сборка; ревью — запрос `/stores` не выполняется без роли SELLER
- [x] 1.2 `hooks/useCatalogPermissions.js` по D1/D3 (`canManageCategories`, `canManageProduct(product)`, mock-режим — всё разрешено). Проверка (ревью): условия соответствуют spec `frontend-catalog-management`

## 2. Экраны

- [x] 2.1 `HomePage`: «Добавить категорию» и `CreateCategoryModal` только при `canManageCategories`. Проверка в браузере: ADMIN видит кнопку, USER и гость — нет
- [x] 2.2 `CategoryCard`: `CategoryActionButtons` только при `canManageCategories`. Проверка в браузере: у USER и гостя на странице категории нет «Редактировать»/«Удалить»
- [x] 2.3 `ProductsPage`: убрать «Добавить товар» и `CreateProductModal`; `EmptyState` без подсказки про кнопку (D4). Проверка в браузере: на `/products` кнопки нет ни у одной роли; пустой каталог — «Товаров пока нет»
- [x] 2.4 Страница товара: `ProductActionButtons` только при `canManageProduct(product)`. Проверка в браузере: продавец видит кнопки у товара своего магазина и не видит у чужого; ADMIN и USER не видят; в Network нет `GET /stores` у не-SELLER

## 3. Интеграционная проверка

- [ ] 3.1 Сборка образа `docker compose up -d --build front` и обход главной, категории, каталога и товара под ADMIN, USER, SELLER и без входа. Проверка: видимость кнопок совпадает со spec
- [x] 3.2 `openspec validate add-role-based-catalog-actions --strict` проходит
