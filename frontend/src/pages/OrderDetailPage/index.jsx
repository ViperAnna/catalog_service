import React, {useEffect, useState} from 'react';
import {Link, useLocation, useNavigate, useParams} from 'react-router-dom';
import {toast} from 'react-hot-toast';
import {FiAlertCircle, FiArrowLeft, FiRefreshCw, FiShoppingBag} from 'react-icons/fi';
import {useOrderStore} from '../../store/useOrderStore';
import LoadingState from '../../components/LoadingState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import {getApiErrorMessage} from '../../utils/apiError';
import {formatMoscowDateTime} from '../../utils/formatDate';
import {
    formatOrderNumber,
    formatRub,
    getOrderStatusColor,
    getOrderStatusLabel,
    ORDER_STATUS,
} from '../../utils/orderStatus';

const DATE_FORMAT = 'DD.MM.YYYY HH:mm';

const OrderDetailPage = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const fetchOrder = useOrderStore((s) => s.fetchOrder);
    const cancelOrder = useOrderStore((s) => s.cancelOrder);
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [confirmCancel, setConfirmCancel] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            setOrder(await fetchOrder(id));
        } catch (e) {
            setOrder(null);
            setError(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const handleCancel = async () => {
        if (cancelling) return;
        setCancelling(true);
        try {
            setOrder(await cancelOrder(id));
            toast.success('Заказ отменён');
            setConfirmCancel(false);
        } catch (err) {
            setConfirmCancel(false);
            if (err?.status === 409) {
                toast.error('Заказ уже нельзя отменить');
                try {
                    setOrder(await fetchOrder(id));
                } catch {
                    // остается прежнее состояние заказа
                }
            } else {
                toast.error(getApiErrorMessage(err, {404: 'Заказ не найден'}));
            }
        } finally {
            setCancelling(false);
        }
    };

    const backButton = (
        <button
            onClick={() => (location.state?.fromOrdersList ? navigate(-1) : navigate('/orders'))}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6 transition-colors">
            <FiArrowLeft className="w-4 h-4"/>
            К моим заказам
        </button>
    );

    if (loading) return <LoadingState message="Загрузка заказа…"/>;

    if (error) {
        const notFound = error.status === 404 || error.status === 400;
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {backButton}
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiAlertCircle className={`w-12 h-12 mx-auto mb-4 ${notFound ? 'text-gray-300' : 'text-red-400'}`}/>
                    <p className="text-gray-700 mb-4">{notFound ? 'Заказ не найден' : getApiErrorMessage(error)}</p>
                    {notFound ? (
                        <Link to="/orders" className="text-sm text-emerald-600 font-medium hover:underline">
                            К моим заказам
                        </Link>
                    ) : (
                        <button
                            onClick={load}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
                            <FiRefreshCw className="w-4 h-4"/>
                            Повторить
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (!order) return null;
    const items = Array.isArray(order.items) ? order.items : [];

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {backButton}

            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                        <FiShoppingBag className="w-6 h-6 text-white"/>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800" title={order.id}>
                            Заказ {formatOrderNumber(order.id)}
                        </h1>
                        <p className="text-sm text-gray-500">
                            Оформлен {formatMoscowDateTime(order.createdAt, DATE_FORMAT)}
                            {order.cancelledAt && ` · отменён ${formatMoscowDateTime(order.cancelledAt, DATE_FORMAT)}`}
                        </p>
                    </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getOrderStatusColor(order.status)}`}>
                    {getOrderStatusLabel(order.status)}
                </span>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                {items.map((item) => (
                    <div key={item.productId} className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4">
                        <div className="flex-1 min-w-[10rem]">
                            <p className="font-medium text-gray-800">{item.productName}</p>
                            {item.articleNumber && <p className="text-xs text-gray-400">Арт. {item.articleNumber}</p>}
                        </div>
                        <p className="text-sm text-gray-500">{formatRub(item.unitPrice)} × {item.quantity}</p>
                        <p className="w-28 text-right font-semibold text-gray-800">{formatRub(item.lineTotal)}</p>
                    </div>
                ))}
                <div className="flex items-center justify-between p-4">
                    <span className="text-lg text-gray-600">Итого · позиций: {order.itemsCount}</span>
                    <span className="text-2xl font-bold text-emerald-600">{formatRub(order.totalAmount)}</span>
                </div>
            </div>

            {order.status === ORDER_STATUS.CREATED && (
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={() => setConfirmCancel(true)}
                        disabled={cancelling}
                        className="px-5 py-2.5 font-medium rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50">
                        Отменить заказ
                    </button>
                </div>
            )}

            {confirmCancel && (
                <ConfirmDialog
                    title="Отменить заказ?"
                    message={`Заказ ${formatOrderNumber(order.id)} будет отменён. Это действие нельзя вернуть.`}
                    confirmLabel="Отменить заказ"
                    cancelLabel="Не отменять"
                    onConfirm={handleCancel}
                    onCancel={() => setConfirmCancel(false)}
                />
            )}
        </div>
    );
};

export default OrderDetailPage;
