import React, {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {toast} from 'react-hot-toast';
import {FiAlertCircle, FiMinus, FiPlus, FiRefreshCw, FiShoppingCart, FiTrash2} from 'react-icons/fi';
import {useCartStore} from '../../store/useCartStore';
import LoadingState from '../../components/LoadingState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import {getApiErrorMessage} from '../../utils/apiError';
import {formatRub} from '../../utils/orderStatus';

const MIN_QTY = 1;
const MAX_QTY = 99;

const CartLine = ({item}) => {
    const pending = useCartStore((s) => s.pending.includes(item.productId));
    const checkingOut = useCartStore((s) => s.checkingOut);
    const setQuantity = useCartStore((s) => s.setQuantity);
    const removeItem = useCartStore((s) => s.removeItem);
    const disabled = pending || checkingOut;

    const changeQuantity = async (quantity) => {
        try {
            await setQuantity(item.productId, quantity);
        } catch (err) {
            toast.error(getApiErrorMessage(err, {404: 'Этого товара уже нет в корзине'}));
        }
    };

    const remove = async () => {
        try {
            await removeItem(item.productId);
        } catch (err) {
            toast.error(getApiErrorMessage(err, {404: 'Этого товара уже нет в корзине'}));
        }
    };

    const removeButton = (
        <button
            onClick={remove}
            disabled={disabled}
            title="Удалить из корзины"
            className="p-2 text-gray-400 hover:text-red-600 rounded-lg transition-colors disabled:opacity-50">
            <FiTrash2 className="w-4 h-4"/>
        </button>
    );

    if (!item.available) {
        return (
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                <FiAlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0"/>
                <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-500 truncate">{item.name || 'Товар недоступен'}</p>
                    <p className="text-sm text-amber-600">Товар недоступен · {item.quantity} шт.</p>
                </div>
                {removeButton}
            </div>
        );
    }

    return (
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="flex-1 min-w-[10rem]">
                <Link
                    to={`/products/${item.productId}`}
                    className="font-medium text-gray-800 hover:text-emerald-600 line-clamp-2"
                    title={item.name}>
                    {item.name}
                </Link>
                <p className="text-sm text-gray-500">{formatRub(item.unitPrice)} за шт.</p>
            </div>
            <div className="flex items-center gap-1">
                <button
                    onClick={() => changeQuantity(item.quantity - 1)}
                    disabled={disabled || item.quantity <= MIN_QTY}
                    title="Уменьшить"
                    className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent">
                    <FiMinus className="w-4 h-4"/>
                </button>
                <span className="w-10 text-center font-medium">{item.quantity}</span>
                <button
                    onClick={() => changeQuantity(item.quantity + 1)}
                    disabled={disabled || item.quantity >= MAX_QTY}
                    title="Увеличить"
                    className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent">
                    <FiPlus className="w-4 h-4"/>
                </button>
            </div>
            <p className="w-28 text-right font-semibold text-gray-800">{formatRub(item.lineTotal)}</p>
            {removeButton}
        </div>
    );
};

const CartPage = () => {
    const navigate = useNavigate();
    const cart = useCartStore((s) => s.cart);
    const error = useCartStore((s) => s.error);
    const checkingOut = useCartStore((s) => s.checkingOut);
    const fetchCart = useCartStore((s) => s.fetchCart);
    const clearCart = useCartStore((s) => s.clearCart);
    const checkout = useCartStore((s) => s.checkout);
    const [initialLoading, setInitialLoading] = useState(true);
    const [confirmClear, setConfirmClear] = useState(false);

    const load = async () => {
        setInitialLoading(true);
        try {
            await fetchCart();
        } catch {
            // ошибка хранится в сторе и показывается ниже
        } finally {
            setInitialLoading(false);
        }
    };

    // Страница всегда перечитывает корзину: счетчик мог устареть (другая вкладка).
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const items = Array.isArray(cart?.items) ? cart.items : [];
    const available = items.filter((i) => i.available);
    const unavailable = items.filter((i) => !i.available);

    const handleClear = async () => {
        try {
            await clearCart();
            toast.success('Корзина очищена');
            setConfirmClear(false);
        } catch (err) {
            toast.error(getApiErrorMessage(err));
        }
    };

    const handleCheckout = async () => {
        try {
            const order = await checkout();
            if (!order) return;
            toast.success('Заказ оформлен');
            navigate(`/orders/${order.id}`);
        } catch (err) {
            toast.error(getApiErrorMessage(err, {
                409: 'Состав корзины изменился или в ней есть недоступные товары — проверьте корзину',
            }));
        }
    };

    if (initialLoading) return <LoadingState message="Загрузка корзины…"/>;

    // Ошибка показывается, только если корзину не удалось получить при открытии страницы.
    if (error && items.length === 0) {
        return (
            <div className="container mx-auto px-4 py-16 max-w-3xl text-center">
                <FiAlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4"/>
                <p className="text-gray-700 mb-6">{getApiErrorMessage(error)}</p>
                <button
                    onClick={load}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
                    <FiRefreshCw className="w-4 h-4"/>
                    Повторить
                </button>
            </div>
        );
    }

    let checkoutBlockReason = null;
    if (unavailable.length > 0) checkoutBlockReason = 'Удалите недоступные товары, чтобы оформить заказ';
    else if (available.length === 0) checkoutBlockReason = 'В корзине нет товаров для заказа';

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <FiShoppingCart className="w-6 h-6 text-white"/>
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Корзина</h1>
                    {items.length > 0 && <p className="text-sm text-gray-500">Позиций: {cart.itemsCount}</p>}
                </div>
            </div>

            {items.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-4"/>
                    <p className="text-gray-500 mb-1">Корзина пуста</p>
                    <Link to="/products" className="text-sm text-emerald-600 font-medium hover:underline">
                        Перейти в каталог
                    </Link>
                </div>
            ) : (
                <>
                    {available.length > 0 && (
                        <div className="space-y-3">
                            {available.map((item) => <CartLine key={item.productId} item={item}/>)}
                        </div>
                    )}

                    {unavailable.length > 0 && (
                        <div className="mt-6">
                            <h2 className="text-sm font-semibold text-gray-600 mb-2">Недоступные товары</h2>
                            <div className="space-y-3">
                                {unavailable.map((item) => <CartLine key={item.productId} item={item}/>)}
                            </div>
                        </div>
                    )}

                    <div className="mt-8 p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-lg text-gray-600">Итого</span>
                            <span className="text-2xl font-bold text-emerald-600">{formatRub(cart.total)}</span>
                        </div>
                        {checkoutBlockReason && (
                            <p className="mb-4 text-sm text-amber-600 flex items-center gap-2">
                                <FiAlertCircle className="w-4 h-4 flex-shrink-0"/>
                                {checkoutBlockReason}
                            </p>
                        )}
                        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
                            <button
                                onClick={() => setConfirmClear(true)}
                                disabled={checkingOut}
                                className="px-5 py-2.5 text-gray-600 font-medium rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50">
                                Очистить корзину
                            </button>
                            <button
                                onClick={handleCheckout}
                                disabled={Boolean(checkoutBlockReason) || checkingOut}
                                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                {checkingOut ? 'Оформляем…' : 'Оформить заказ'}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {confirmClear && (
                <ConfirmDialog
                    title="Очистить корзину?"
                    message="Все товары будут удалены из корзины. Оформленные заказы это не затронет."
                    confirmLabel="Очистить"
                    onConfirm={handleClear}
                    onCancel={() => setConfirmClear(false)}
                />
            )}
        </div>
    );
};

export default CartPage;
