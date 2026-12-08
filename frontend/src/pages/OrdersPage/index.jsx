import React, {useEffect, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {FiAlertCircle, FiChevronRight, FiRefreshCw, FiShoppingBag} from 'react-icons/fi';
import {ORDERS_PAGE_SIZE, useOrderStore} from '../../store/useOrderStore';
import LoadingState from '../../components/LoadingState';
import Pagination from '../ProductsPage/components/Pagination';
import {getApiErrorMessage} from '../../utils/apiError';
import {formatMoscowDateTime} from '../../utils/formatDate';
import {formatOrderNumber, formatRub, getOrderStatusColor, getOrderStatusLabel} from '../../utils/orderStatus';

const parsePage = (value) => {
    const n = Number.parseInt(value ?? '0', 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
};

const OrdersPage = () => {
    const fetchOrders = useOrderStore((s) => s.fetchOrders);
    const [searchParams, setSearchParams] = useSearchParams();
    const page = parsePage(searchParams.get('page'));
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            setData(await fetchOrders(page));
        } catch (e) {
            setError(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    const changePage = (next) => {
        setSearchParams(next > 0 ? {page: String(next)} : {});
        window.scrollTo({top: 0, behavior: 'smooth'});
    };

    const orders = Array.isArray(data?.content) ? data.content : [];

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <FiShoppingBag className="w-6 h-6 text-white"/>
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Мои заказы</h1>
                    {data?.totalElements > 0 && <p className="text-sm text-gray-500">Всего: {data.totalElements}</p>}
                </div>
            </div>

            {loading ? (
                <LoadingState message="Загрузка заказов…"/>
            ) : error ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiAlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4"/>
                    <p className="text-gray-700 mb-6">{getApiErrorMessage(error)}</p>
                    <button
                        onClick={load}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
                        <FiRefreshCw className="w-4 h-4"/>
                        Повторить
                    </button>
                </div>
            ) : orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4"/>
                    <p className="text-gray-500 mb-1">Заказов пока нет</p>
                    <Link to="/products" className="text-sm text-emerald-600 font-medium hover:underline">
                        Перейти в каталог
                    </Link>
                </div>
            ) : (
                <>
                    <div className="space-y-3">
                        {orders.map((order) => (
                            <Link
                                key={order.id}
                                to={`/orders/${order.id}`}
                                state={{fromOrdersList: true}}
                                className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200 transition-all">
                                <div className="flex-1 min-w-[10rem]">
                                    <p className="font-semibold text-gray-800" title={order.id}>{formatOrderNumber(order.id)}</p>
                                    <p className="text-sm text-gray-500">
                                        от {formatMoscowDateTime(order.createdAt, 'DD.MM.YYYY HH:mm')} · позиций: {order.itemsCount}
                                    </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                                    {getOrderStatusLabel(order.status)}
                                </span>
                                <span className="w-32 text-right font-semibold text-gray-800">{formatRub(order.totalAmount)}</span>
                                <FiChevronRight className="w-5 h-5 text-gray-400"/>
                            </Link>
                        ))}
                    </div>
                    <Pagination
                        page={data.page ?? page}
                        totalPages={data.totalPages ?? 0}
                        totalElements={data.totalElements ?? 0}
                        size={data.size ?? ORDERS_PAGE_SIZE}
                        onPageChange={changePage}
                        itemLabel="заказов"
                    />
                </>
            )}
        </div>
    );
};

export default OrdersPage;
