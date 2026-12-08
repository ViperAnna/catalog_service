import React from 'react';
import {useNavigate} from 'react-router-dom';
import {toast} from 'react-hot-toast';
import {FiCheck, FiLoader, FiShoppingCart} from 'react-icons/fi';
import {useCartStore} from '../store/useCartStore';
import {useAuthStore} from '../store/useAuthStore';
import {getApiErrorMessage} from '../utils/apiError';
import {PRODUCT_STATUS} from '../utils/productStatus';

// Кнопка «В корзину» (design.md D5). status не передается там, где он неизвестен
// (список желаний): недоступность товара тогда покажет ответ 404.
// Кнопка может стоять внутри <Link> карточки: клик не открывает страницу товара,
// а «В корзине» — кнопка с переходом, а не вложенная ссылка.
const AddToCartButton = ({productId, status, variant = 'icon'}) => {
    const navigate = useNavigate();
    const authEnabled = useAuthStore((s) => s.authEnabled);
    const authenticated = useAuthStore((s) => s.authenticated);
    const isBuyer = useAuthStore((s) => s.isBuyer);
    const inCart = useCartStore((s) => s.cart.items.some((i) => i.productId === productId));
    const pending = useCartStore((s) => s.pending.includes(productId));
    const addItem = useCartStore((s) => s.addItem);

    const buyer = !authEnabled || (authenticated && isBuyer());
    if (!buyer || !productId) return null;
    if (status !== undefined && status !== PRODUCT_STATUS.ACTIVE) return null;

    const stop = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleGoToCart = (e) => {
        stop(e);
        navigate('/cart');
    };

    const handleAdd = async (e) => {
        stop(e);
        if (pending) return;
        try {
            await addItem(productId);
            toast.success('Товар добавлен в корзину');
        } catch (err) {
            if (err?.status === 409) {
                // корзина уже перечитана: если товар в ней — кнопка сама сменится на «В корзине»
                if (useCartStore.getState().hasProduct(productId)) return;
                toast.error('Не удалось добавить: в корзине не больше 50 позиций, либо она занята — попробуйте ещё раз');
                return;
            }
            toast.error(getApiErrorMessage(err, {404: 'Товар сейчас недоступен для заказа'}));
        }
    };

    if (variant === 'full') {
        return inCart ? (
            <button
                onClick={handleGoToCart}
                className="inline-flex items-center gap-2 px-5 py-2.5 font-medium rounded-lg border border-emerald-600 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors">
                <FiCheck className="w-5 h-5"/>
                В корзине
            </button>
        ) : (
            <button
                onClick={handleAdd}
                disabled={pending}
                className="inline-flex items-center gap-2 px-5 py-2.5 font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors">
                {pending ? <FiLoader className="w-5 h-5 animate-spin"/> : <FiShoppingCart className="w-5 h-5"/>}
                В корзину
            </button>
        );
    }

    return inCart ? (
        <button
            onClick={handleGoToCart}
            title="Товар в корзине — перейти в корзину"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg border border-emerald-600 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors">
            <FiCheck className="w-4 h-4"/>
            В корзине
        </button>
    ) : (
        <button
            onClick={handleAdd}
            disabled={pending}
            title="Добавить в корзину"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors">
            {pending ? <FiLoader className="w-4 h-4 animate-spin"/> : <FiShoppingCart className="w-4 h-4"/>}
            В корзину
        </button>
    );
};

export default AddToCartButton;
