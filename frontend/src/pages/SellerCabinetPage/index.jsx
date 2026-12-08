import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {toast} from 'react-hot-toast';
import {
    FiAlertCircle,
    FiAlertTriangle,
    FiBriefcase,
    FiChevronRight,
    FiEdit2,
    FiPlus,
    FiRefreshCw,
    FiTrash2,
    FiUnlock,
} from 'react-icons/fi';
import {useSellerStore} from '../../store/useSellerStore';
import {useSellerStoresStore} from '../../store/useSellerStoresStore';
import LoadingState from '../../components/LoadingState';
import ReasonDialog from '../../components/ui/ReasonDialog';
import StoreForm from '../../components/seller/StoreForm';
import ApplicationDetails, {ApplicationStatusBadge} from '../../components/seller/ApplicationDetails';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';
import {getApplicationTypeLabel, getEntityStatusColor, getEntityStatusLabel} from '../../utils/sellerLabels';
import {formatMoscowDateTime} from '../../utils/formatDate';
import {hasErrors, trimFields, validateEmail, validatePaymentAccount, validatePhone} from '../../utils/sellerValidation';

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

const Retry = ({error, onRetry}) => (
    <div className="text-center py-6">
        <FiAlertCircle className="w-8 h-8 text-red-400 mx-auto mb-2"/>
        <p className="text-gray-700 mb-4">{getSellerApiErrorMessage(error, 'cabinet')}</p>
        <button onClick={onRetry}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
            <FiRefreshCw className="w-4 h-4"/>
            Повторить
        </button>
    </div>
);

// Форма заявки на изменение данных продавца: телефон и счет обязательны, email — нет.
const UpdateApplicationForm = ({onSubmit, onCancel}) => {
    const [form, setForm] = useState({phoneNumber: '', email: '', paymentAccount: ''});
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [serverError, setServerError] = useState(null);

    const submit = async (e) => {
        e.preventDefault();
        const found = {
            phoneNumber: validatePhone(form.phoneNumber),
            email: validateEmail(form.email, {required: false}),
            paymentAccount: validatePaymentAccount(form.paymentAccount),
        };
        setErrors(found);
        if (hasErrors(found) || busy) return;
        setBusy(true);
        setServerError(null);
        try {
            await onSubmit(trimFields(form));
        } catch (err) {
            setServerError(getSellerApiErrorMessage(err, 'cabinet'));
        } finally {
            setBusy(false);
        }
    };

    const field = (name, label, props) => (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
                name={name}
                value={form[name]}
                onChange={(e) => {
                    setForm((f) => ({...f, [name]: e.target.value}));
                    setErrors((er) => ({...er, [name]: null}));
                }}
                disabled={busy}
                {...props}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${errors[name] ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors[name] && <p className="text-xs text-red-600 mt-1">{errors[name]}</p>}
        </div>
    );

    return (
        <form onSubmit={submit} noValidate className="mt-4 p-4 bg-gray-50 rounded-xl space-y-4">
            <p className="text-sm text-gray-600">Новые данные вступят в силу после одобрения модератором.</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {field('phoneNumber', 'Телефон', {placeholder: '+79991234567', inputMode: 'tel', maxLength: 12})}
                {field('paymentAccount', 'Расчетный счет', {placeholder: '20 цифр', inputMode: 'numeric', maxLength: 20})}
                {field('email', 'Email (необязательно)', {type: 'email', maxLength: 100})}
            </div>
            {serverError && <p className="text-sm text-red-600">{serverError}</p>}
            <div className="flex justify-end gap-3">
                <button type="button" onClick={onCancel} disabled={busy}
                        className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-100 rounded-lg">Отмена</button>
                <button type="submit" disabled={busy}
                        className="px-5 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                    {busy ? 'Отправляем…' : 'Отправить заявку'}
                </button>
            </div>
        </form>
    );
};

const SellerCabinetPage = () => {
    const {fetchMe, fetchCurrentApplication, fetchHistory, submitUpdate, submitDeletion, submitUnblock} = useSellerStore();
    const stores = useSellerStoresStore((s) => s.stores);
    const storesError = useSellerStoresStore((s) => s.error);
    const fetchStores = useSellerStoresStore((s) => s.fetchStores);
    const createStore = useSellerStoresStore((s) => s.createStore);

    const [seller, setSeller] = useState(null);
    const [current, setCurrent] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [storesLoading, setStoresLoading] = useState(true);
    const [showStoreForm, setShowStoreForm] = useState(false);
    const [showUpdateForm, setShowUpdateForm] = useState(false);
    const [dialog, setDialog] = useState(null);

    const loadSeller = async () => {
        setLoading(true);
        setError(null);
        try {
            const [me, cur, hist] = await Promise.all([fetchMe(), fetchCurrentApplication(), fetchHistory()]);
            setSeller(me);
            setCurrent(cur);
            setHistory(hist);
        } catch (e) {
            setError(e);
        } finally {
            setLoading(false);
        }
    };

    const loadStores = async () => {
        setStoresLoading(true);
        try {
            await fetchStores();
        } catch {
            // ошибка хранится в сторе и показывается в блоке магазинов
        } finally {
            setStoresLoading(false);
        }
    };

    useEffect(() => {
        loadSeller();
        loadStores();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const active = seller?.sellerStatus === 'ACTIVE';
    const blocked = seller?.sellerStatus === 'BLOCKED';
    const hasPending = current?.sellerApplicationStatus === 'PENDING';

    const afterApplication = async (text) => {
        toast.success(text);
        setDialog(null);
        setShowUpdateForm(false);
        await loadSeller();
    };

    const runDialog = async (action, text) => {
        try {
            await action();
            await afterApplication(text);
        } catch (err) {
            toast.error(getSellerApiErrorMessage(err, 'cabinet'));
        }
    };

    if (loading) return <LoadingState message="Загрузка кабинета…"/>;

    if (error) {
        const notFound = error.status === 404;
        return (
            <div className="container mx-auto px-4 py-16 max-w-3xl">
                {notFound ? (
                    <div className="text-center bg-white rounded-2xl border border-gray-100 p-8">
                        <FiAlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4"/>
                        <p className="text-gray-700">Данные продавца не найдены. Обратитесь к администратору.</p>
                    </div>
                ) : (
                    <Retry error={error} onRetry={loadSeller}/>
                )}
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <FiBriefcase className="w-6 h-6 text-white"/>
                </div>
                <h1 className="text-2xl font-bold text-gray-800">Кабинет продавца</h1>
            </div>

            <Section
                title="Продавец"
                action={seller && (
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getEntityStatusColor(seller.sellerStatus)}`}>
                        {getEntityStatusLabel(seller.sellerStatus)}
                    </span>
                )}>
                <p className="text-sm text-gray-500">Продавец № {seller?.id} · с {formatMoscowDateTime(seller?.createdAt, 'DD.MM.YYYY')}</p>
                {seller?.moderatorComment && (
                    <p className="mt-2 text-sm text-gray-700">Комментарий модератора: {seller.moderatorComment}</p>
                )}
                {blocked && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex gap-3">
                        <FiAlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"/>
                        <div className="text-sm text-red-800">
                            <p className="font-medium">Продавец заблокирован модератором.</p>
                            <p>Создание, изменение и удаление магазинов и товаров, а также заявка на изменение данных недоступны.</p>
                            <button
                                onClick={() => setDialog('unblock')}
                                disabled={hasPending}
                                className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-white border border-red-300 text-red-700 rounded-lg hover:bg-red-100 disabled:opacity-50">
                                <FiUnlock className="w-4 h-4"/>
                                Подать заявку на разблокировку
                            </button>
                        </div>
                    </div>
                )}
            </Section>

            <Section
                title="Магазины"
                action={!showStoreForm && (
                    <button
                        onClick={() => setShowStoreForm(true)}
                        disabled={!active}
                        title={active ? undefined : 'Недоступно: продавец заблокирован'}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                        <FiPlus className="w-4 h-4"/>
                        Новый магазин
                    </button>
                )}>
                {showStoreForm && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                        <StoreForm
                            mode="create"
                            submitLabel="Создать магазин"
                            onCancel={() => setShowStoreForm(false)}
                            onSubmit={async (values) => {
                                await createStore(values);
                                toast.success('Магазин создан');
                                setShowStoreForm(false);
                            }}
                        />
                    </div>
                )}
                {storesLoading ? (
                    <p className="text-gray-500">Загрузка магазинов…</p>
                ) : storesError ? (
                    <Retry error={storesError} onRetry={loadStores}/>
                ) : stores.length === 0 ? (
                    <p className="text-gray-500">Магазинов пока нет. Создайте магазин, чтобы добавлять товары.</p>
                ) : (
                    <div className="space-y-3">
                        {stores.map((s) => (
                            <Link
                                key={s.id}
                                to={`/seller/stores/${s.id}`}
                                className="flex flex-wrap items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-green-200 hover:shadow-sm transition-all">
                                <div className="flex-1 min-w-[10rem]">
                                    <p className="font-semibold text-gray-800">{s.storeName}</p>
                                    <p className="text-sm text-gray-500">
                                        {[s.email, s.phoneNumber].filter(Boolean).join(' · ')} · с {formatMoscowDateTime(s.createdAt, 'DD.MM.YYYY')}
                                    </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getEntityStatusColor(s.status)}`}>
                                    {getEntityStatusLabel(s.status)}
                                </span>
                                <FiChevronRight className="w-5 h-5 text-gray-400"/>
                            </Link>
                        ))}
                    </div>
                )}
            </Section>

            <Section title="Заявки продавца">
                {current ? (
                    <ApplicationDetails application={current}/>
                ) : (
                    <p className="text-gray-500">Заявок нет.</p>
                )}
                {hasPending && (
                    <p className="mt-3 text-sm text-amber-700">Пока заявка на рассмотрении, новые заявки подать нельзя.</p>
                )}
                <div className="mt-4 flex flex-wrap gap-3">
                    <button
                        onClick={() => setShowUpdateForm(true)}
                        disabled={!active || hasPending || showUpdateForm}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-emerald-600 text-emerald-700 rounded-lg hover:bg-emerald-50 disabled:opacity-50">
                        <FiEdit2 className="w-4 h-4"/>
                        Изменить данные продавца
                    </button>
                    <button
                        onClick={() => setDialog('deletion')}
                        disabled={hasPending}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50">
                        <FiTrash2 className="w-4 h-4"/>
                        Удалить аккаунт продавца
                    </button>
                </div>
                {showUpdateForm && (
                    <UpdateApplicationForm
                        onCancel={() => setShowUpdateForm(false)}
                        onSubmit={async (values) => {
                            await submitUpdate(values);
                            await afterApplication('Заявка на изменение данных отправлена');
                        }}
                    />
                )}
                {history.length > 0 && (
                    <div className="mt-6">
                        <h3 className="text-sm font-semibold text-gray-600 mb-2">История заявок</h3>
                        <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl">
                            {history.map((a) => (
                                <div key={a.id} className="p-3 flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="font-medium text-gray-800">{getApplicationTypeLabel(a.applicationType)}</p>
                                        <p className="text-xs text-gray-500">{formatMoscowDateTime(a.createdAt, DATE)}</p>
                                        {a.moderatorComment && <p className="text-sm text-gray-600 mt-1">Комментарий: {a.moderatorComment}</p>}
                                    </div>
                                    <ApplicationStatusBadge status={a.sellerApplicationStatus}/>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </Section>

            {dialog === 'deletion' && (
                <ReasonDialog
                    title="Удалить аккаунт продавца?"
                    message="После одобрения модератором будут удалены все магазины, их товары и аккаунт продавца. Действие необратимо."
                    label="Причина удаления"
                    confirmLabel="Отправить заявку"
                    onConfirm={(reason) => runDialog(() => submitDeletion(reason), 'Заявка на удаление отправлена')}
                    onCancel={() => setDialog(null)}
                />
            )}
            {dialog === 'unblock' && (
                <ReasonDialog
                    title="Заявка на разблокировку"
                    message="Опишите, что исправлено. Заявку рассмотрит модератор."
                    confirmLabel="Отправить заявку"
                    onConfirm={(reason) => runDialog(() => submitUnblock(reason), 'Заявка на разблокировку отправлена')}
                    onCancel={() => setDialog(null)}
                />
            )}
        </div>
    );
};

export default SellerCabinetPage;
