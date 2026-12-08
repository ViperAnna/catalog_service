import React, {useEffect, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {toast} from 'react-hot-toast';
import {FiAlertCircle, FiAlertTriangle, FiArrowLeft, FiEdit2, FiPlus, FiRefreshCw, FiTrash2} from 'react-icons/fi';
import {useSellerStoresStore} from '../../store/useSellerStoresStore';
import LoadingState from '../../components/LoadingState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import StoreForm from '../../components/seller/StoreForm';
import {ApplicationStatusBadge} from '../../components/seller/ApplicationDetails';
import EmptyImage from '../../components/EmptyImage';
import CreateProductModal from '../ProductsPage/components/CreateProductModal/index.jsx';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';
import {getApiErrorMessage} from '../../utils/apiError';
import {getEntityStatusColor, getEntityStatusLabel} from '../../utils/sellerLabels';
import {getProductStatusColor, getProductStatusLabel} from '../../utils/productStatus';
import {formatMoscowDateTime} from '../../utils/formatDate';
import {formatRub} from '../../utils/orderStatus';

const DATE = 'DD.MM.YYYY HH:mm';

const Section = ({title, action, children}) => (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
            {action}
        </div>
        {children}
    </section>
);

const Row = ({label, value}) => (
    <div>
        <dt className="text-xs text-gray-500">{label}</dt>
        <dd className="text-gray-800 break-words">{value || '—'}</dd>
    </div>
);

const SellerStorePage = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const {fetchStore, updateStore, deleteStore, fetchChangeRequests, fetchStoreProducts} = useSellerStoresStore();

    const [store, setStore] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [requests, setRequests] = useState([]);
    const [products, setProducts] = useState([]);
    const [productsError, setProductsError] = useState(null);
    const [editing, setEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [productModal, setProductModal] = useState(false);

    const loadProducts = async () => {
        setProductsError(null);
        try {
            setProducts(await fetchStoreProducts(id));
        } catch (e) {
            setProductsError(e);
        }
    };

    const loadRequests = async () => {
        try {
            setRequests(await fetchChangeRequests(id));
        } catch {
            setRequests([]);
        }
    };

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            setStore(await fetchStore(id));
            await Promise.all([loadRequests(), loadProducts()]);
        } catch (e) {
            setStore(null);
            setError(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const back = (
        <Link to="/seller" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-800">
            <FiArrowLeft className="w-4 h-4"/>
            В кабинет продавца
        </Link>
    );

    if (loading) return <LoadingState message="Загрузка магазина…"/>;

    if (error) {
        const notFound = error.status === 404 || error.status === 400;
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
                {back}
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiAlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4"/>
                    <p className="text-gray-700 mb-6">{notFound ? 'Магазин не найден' : getSellerApiErrorMessage(error, 'cabinet')}</p>
                    {!notFound && (
                        <button onClick={load}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                            <FiRefreshCw className="w-4 h-4"/>
                            Повторить
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (!store) return null;

    // Изменения недоступны, если магазин или продавец не активен (design.md D5); сервер — источник истины.
    const storeActive = store.status === 'ACTIVE';
    const sellerActive = store.sellerStatus === 'ACTIVE';
    const canChange = storeActive && sellerActive;
    const blockReason = !sellerActive
        ? 'Продавец заблокирован модератором'
        : !storeActive ? 'Магазин заблокирован модератором' : null;
    const hasPendingRequest = requests.some((r) => r.status === 'PENDING');

    const handleDelete = async () => {
        try {
            await deleteStore(store.id);
            toast.success('Магазин удален. Его товары исчезнут из каталога в течение нескольких секунд');
            navigate('/seller');
        } catch (err) {
            setConfirmDelete(false);
            toast.error(getSellerApiErrorMessage(err, 'cabinet'));
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
            {back}

            <Section
                title={store.storeName}
                action={
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getEntityStatusColor(store.status)}`}>
                        {getEntityStatusLabel(store.status)}
                    </span>
                }>
                {blockReason && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2 text-sm text-red-800">
                        <FiAlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5"/>
                        {blockReason}: изменение магазина и его товаров недоступно.
                    </div>
                )}
                {editing ? (
                    <StoreForm
                        mode="edit"
                        initial={store}
                        submitLabel="Отправить на модерацию"
                        onCancel={() => setEditing(false)}
                        onSubmit={async (values) => {
                            await updateStore(store.id, values);
                            toast.success('Изменения отправлены на модерацию');
                            setEditing(false);
                            await loadRequests();
                        }}
                    />
                ) : (
                    <>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Row label="Email" value={store.email}/>
                            <Row label="Телефон" value={store.phoneNumber}/>
                            <Row label="Описание" value={store.description}/>
                            <Row label="Создан" value={formatMoscowDateTime(store.createdAt, DATE)}/>
                        </dl>
                        {hasPendingRequest && (
                            <p className="mt-4 text-sm text-amber-700">Изменения магазина на рассмотрении у модератора.</p>
                        )}
                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                onClick={() => setEditing(true)}
                                disabled={!canChange || hasPendingRequest}
                                className="inline-flex items-center gap-2 px-4 py-2 border border-emerald-600 text-emerald-700 rounded-lg hover:bg-emerald-50 disabled:opacity-50">
                                <FiEdit2 className="w-4 h-4"/>
                                Изменить магазин
                            </button>
                            <button
                                onClick={() => setConfirmDelete(true)}
                                disabled={!canChange}
                                className="inline-flex items-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50">
                                <FiTrash2 className="w-4 h-4"/>
                                Удалить магазин
                            </button>
                        </div>
                    </>
                )}
            </Section>

            <Section
                title={`Товары магазина${products.length ? ` (${products.length})` : ''}`}
                action={
                    <button
                        onClick={() => setProductModal(true)}
                        disabled={!canChange}
                        title={blockReason || undefined}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                        <FiPlus className="w-4 h-4"/>
                        Добавить товар
                    </button>
                }>
                {productsError ? (
                    <div className="text-center py-6">
                        <p className="text-gray-700 mb-4">{getApiErrorMessage(productsError, {403: 'Нет доступа к товарам магазина'})}</p>
                        <button onClick={loadProducts}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                            <FiRefreshCw className="w-4 h-4"/>
                            Повторить
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    <p className="text-gray-500">В магазине пока нет товаров.</p>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {products.map((p) => (
                            <Link key={p.id} to={`/products/${p.id}`} className="flex items-center gap-4 py-3 hover:bg-gray-50 rounded-lg px-2">
                                <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                                    {p.imagesUrl?.[0] ? (
                                        <img src={p.imagesUrl[0]} alt={p.name} className="w-full h-full object-cover"/>
                                    ) : (
                                        <EmptyImage size="sm"/>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-800 truncate">{p.name}</p>
                                    <p className="text-sm text-gray-500">{p.articleNumber ? `Арт. ${p.articleNumber} · ` : ''}{formatRub(p.price)}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getProductStatusColor(p.status)}`}>
                                    {getProductStatusLabel(p.status)}
                                </span>
                            </Link>
                        ))}
                    </div>
                )}
            </Section>

            <Section title="Заявки на изменение магазина">
                {requests.length === 0 ? (
                    <p className="text-gray-500">Заявок не было.</p>
                ) : (
                    <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl">
                        {requests.map((r) => (
                            <div key={r.id} className="p-3 flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-medium text-gray-800">{r.storeName}</p>
                                    <p className="text-xs text-gray-500">{formatMoscowDateTime(r.createdAt, DATE)}</p>
                                    {r.moderatorComment && <p className="text-sm text-gray-600 mt-1">Комментарий: {r.moderatorComment}</p>}
                                </div>
                                <ApplicationStatusBadge status={r.status}/>
                            </div>
                        ))}
                    </div>
                )}
            </Section>

            {confirmDelete && (
                <ConfirmDialog
                    title="Удалить магазин?"
                    message={`Магазин «${store.storeName}» и все его товары будут удалены. Действие необратимо.`}
                    confirmLabel="Удалить магазин"
                    onConfirm={handleDelete}
                    onCancel={() => setConfirmDelete(false)}
                />
            )}

            <CreateProductModal
                isOpen={productModal}
                onClose={() => setProductModal(false)}
                storeId={store.id}
                subtitle={`Товар появится в магазине «${store.storeName}»`}
                onCreated={loadProducts}
            />
        </div>
    );
};

export default SellerStorePage;
