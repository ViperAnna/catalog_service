import {mockData} from './mockData';

// Моки корзины и заказов order-service для mock-режима (design.md D10).
// Данные в localStorage, форматы ответов и коды ошибок — как у order-service.
const CART_KEY = 'mock_cart';
const ORDERS_KEY = 'mock_orders';
const DELAY_MS = 300;
const MAX_CART_ITEMS = 50;

const read = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? [];
    } catch {
        return [];
    }
};
const write = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // хранилище недоступно (приватный режим): изменение не сохранится
    }
};

const httpError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

// Формат дат order-service: yyyy-MM-dd HH:mm:ss в UTC.
const nowUtc = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

const round2 = (n) => Math.round(n * 100) / 100;

const findProduct = (productId) =>
    (mockData.products || []).find((p) => String(p.id) === String(productId));

const isAvailable = (product) => Boolean(product) && product.status === 'ACTIVE';

const buildCart = () => {
    const items = read(CART_KEY).map(({productId, quantity}) => {
        const product = findProduct(productId);
        if (!isAvailable(product)) return {productId, quantity, available: false};
        return {
            productId,
            quantity,
            available: true,
            name: product.name,
            storeId: product.storeId ?? 1,
            unitPrice: product.price,
            lineTotal: round2(product.price * quantity),
        };
    });
    const total = round2(items.filter((i) => i.available).reduce((sum, i) => sum + i.lineTotal, 0));
    return {items, total, itemsCount: items.length};
};

const validQuantity = (q) => Number.isInteger(q) && q >= 1 && q <= 99;

const summary = ({items, ...order}) => order;

const handlers = {
    'GET /cart': () => ({data: buildCart(), status: 200}),

    'DELETE /cart': () => {
        write(CART_KEY, []);
        return {status: 204};
    },

    'POST /cart/items': (_, body) => {
        const {productId, quantity} = body || {};
        if (!productId || !validQuantity(quantity)) throw httpError(400, 'Validation failed');
        if (!isAvailable(findProduct(productId))) throw httpError(404, `Product [${productId}] is not available`);
        const cart = read(CART_KEY);
        if (cart.some((i) => String(i.productId) === String(productId))) {
            throw httpError(409, `Product [${productId}] is already in the cart`);
        }
        if (cart.length >= MAX_CART_ITEMS) throw httpError(409, `Cart can contain at most ${MAX_CART_ITEMS} items.`);
        write(CART_KEY, [...cart, {productId, quantity}]);
        return {data: {productId, quantity}, status: 201};
    },

    'PUT /cart/items/:id': ([id], body) => {
        const quantity = body?.quantity;
        if (!validQuantity(quantity)) throw httpError(400, 'Validation failed');
        const cart = read(CART_KEY);
        const item = cart.find((i) => String(i.productId) === id);
        if (!item) throw httpError(404, `Product [${id}] is not in the cart`);
        item.quantity = quantity;
        write(CART_KEY, cart);
        return {data: {productId: item.productId, quantity}, status: 200};
    },

    'DELETE /cart/items/:id': ([id]) => {
        const cart = read(CART_KEY);
        if (!cart.some((i) => String(i.productId) === id)) throw httpError(404, `Product [${id}] is not in the cart`);
        write(CART_KEY, cart.filter((i) => String(i.productId) !== id));
        return {status: 204};
    },

    'POST /orders': () => {
        const cart = buildCart();
        if (cart.items.length === 0) throw httpError(409, 'Cart is empty');
        if (cart.items.some((i) => !i.available)) throw httpError(409, 'Cart contains unavailable items');
        const now = nowUtc();
        const order = {
            id: crypto.randomUUID(),
            status: 'CREATED',
            totalAmount: cart.total,
            itemsCount: cart.itemsCount,
            createdAt: now,
            updatedAt: now,
            cancelledAt: null,
            items: cart.items.map((i) => ({
                productId: i.productId,
                storeId: i.storeId,
                productName: i.name,
                articleNumber: findProduct(i.productId)?.articleNumber ?? null,
                unitPrice: i.unitPrice,
                quantity: i.quantity,
                lineTotal: i.lineTotal,
            })),
        };
        write(ORDERS_KEY, [order, ...read(ORDERS_KEY)]);
        write(CART_KEY, []);
        return {data: order, status: 201};
    },

    'GET /orders': (_, __, query) => {
        const page = Math.max(0, Number.parseInt(query.get('page') ?? '0', 10) || 0);
        const size = Math.min(50, Math.max(1, Number.parseInt(query.get('size') ?? '20', 10) || 20));
        const orders = read(ORDERS_KEY)
            .slice()
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return {
            data: {
                content: orders.slice(page * size, page * size + size).map(summary),
                page,
                size,
                totalElements: orders.length,
                totalPages: Math.ceil(orders.length / size),
            },
            status: 200,
        };
    },

    'GET /orders/:id': ([id]) => {
        const order = read(ORDERS_KEY).find((o) => o.id === id);
        if (!order) throw httpError(404, 'Order not found');
        return {data: order, status: 200};
    },

    'POST /orders/:id/cancel': ([id]) => {
        const orders = read(ORDERS_KEY);
        const order = orders.find((o) => o.id === id);
        if (!order) throw httpError(404, 'Order not found');
        if (order.status !== 'CREATED') throw httpError(409, 'Order cannot be cancelled');
        const now = nowUtc();
        order.status = 'CANCELLED';
        order.cancelledAt = now;
        order.updatedAt = now;
        write(ORDERS_KEY, orders);
        return {data: order, status: 200};
    },
};

const ROUTES = Object.keys(handlers).map((key) => {
    const [method, pattern] = key.split(' ');
    const regex = new RegExp(`^${pattern.replace(/:id/g, '([^/]+)')}$`);
    return {method, regex, handler: handlers[key]};
});

// Возвращает ответ мока или null, если адрес не относится к корзине и заказам.
export const handleCartOrders = async (method, url, body) => {
    const [path, queryString = ''] = String(url).split('?');
    if (!path.startsWith('/cart') && !path.startsWith('/orders')) return null;
    const route = ROUTES.find((r) => r.method === method && r.regex.test(path));
    if (!route) return null;
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    const params = path.match(route.regex).slice(1).map(decodeURIComponent);
    return route.handler(params, body, new URLSearchParams(queryString));
};
