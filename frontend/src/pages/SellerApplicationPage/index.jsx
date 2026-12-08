import React, {useEffect, useState} from 'react';
import {toast} from 'react-hot-toast';
import {FiAlertCircle, FiBriefcase, FiCheckCircle, FiRefreshCw, FiSend} from 'react-icons/fi';
import {useSellerApplicationStore} from '../../store/useSellerApplicationStore';
import LoadingState from '../../components/LoadingState';
import ApplicationDetails, {ApplicationStatusBadge} from '../../components/seller/ApplicationDetails';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';
import {formatMoscowDateTime} from '../../utils/formatDate';
import {getApplicationTypeLabel} from '../../utils/sellerLabels';
import {
    hasErrors,
    trimFields,
    validateEmail,
    validateInn,
    validatePaymentAccount,
    validatePhone,
    validateRequiredText,
} from '../../utils/sellerValidation';

const EMPTY_FORM = {sellerName: '', inn: '', phoneNumber: '', email: '', paymentAccount: ''};

const FIELDS = [
    {name: 'sellerName', label: 'Название продавца', placeholder: 'ООО «Зеленый дом»', maxLength: 50},
    {name: 'inn', label: 'ИНН', placeholder: '10 или 12 цифр', inputMode: 'numeric', maxLength: 12},
    {name: 'phoneNumber', label: 'Телефон', placeholder: '+79991234567', inputMode: 'tel', maxLength: 12},
    {name: 'email', label: 'Email для аккаунта продавца', placeholder: 'seller@example.com', type: 'email', maxLength: 100},
    {name: 'paymentAccount', label: 'Расчетный счет', placeholder: '20 цифр', inputMode: 'numeric', maxLength: 20},
];

const validate = (form) => ({
    sellerName: validateRequiredText(form.sellerName, 50, 'Название'),
    inn: validateInn(form.inn),
    phoneNumber: validatePhone(form.phoneNumber),
    email: validateEmail(form.email),
    paymentAccount: validatePaymentAccount(form.paymentAccount),
});

const RegistrationForm = ({onSubmitted}) => {
    const submitRegistration = useSellerApplicationStore((s) => s.submitRegistration);
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState(null);

    const change = (e) => {
        const {name, value} = e.target;
        setForm((f) => ({...f, [name]: value}));
        if (errors[name]) setErrors((er) => ({...er, [name]: null}));
    };

    const submit = async (e) => {
        e.preventDefault();
        const found = validate(form);
        setErrors(found);
        if (hasErrors(found) || submitting) return;
        setSubmitting(true);
        setServerError(null);
        try {
            const created = await submitRegistration(trimFields(form));
            toast.success('Заявка отправлена на рассмотрение');
            onSubmitted(created);
        } catch (err) {
            setServerError(getSellerApiErrorMessage(err, 'form'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div>
                <h2 className="text-lg font-semibold text-gray-800">Заявка на регистрацию продавца</h2>
                <p className="text-sm text-gray-500">
                    После одобрения модератором будет создан отдельный аккаунт продавца с указанным email.
                </p>
            </div>
            {FIELDS.map(({name, label, ...input}) => (
                <div key={name}>
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    <input
                        id={name}
                        name={name}
                        value={form[name]}
                        onChange={change}
                        disabled={submitting}
                        type={input.type || 'text'}
                        {...input}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${errors[name] ? 'border-red-400' : 'border-gray-300'}`}
                    />
                    {errors[name] && <p className="text-xs text-red-600 mt-1">{errors[name]}</p>}
                </div>
            ))}
            {serverError && (
                <p className="text-sm text-red-600 flex items-center gap-2">
                    <FiAlertCircle className="w-4 h-4 flex-shrink-0"/>
                    {serverError}
                </p>
            )}
            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50">
                    <FiSend className="w-4 h-4"/>
                    {submitting ? 'Отправляем…' : 'Отправить заявку'}
                </button>
            </div>
        </form>
    );
};

const SellerApplicationPage = () => {
    const fetchCurrent = useSellerApplicationStore((s) => s.fetchCurrent);
    const fetchHistory = useSellerApplicationStore((s) => s.fetchHistory);
    const [current, setCurrent] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            const [cur, hist] = await Promise.all([fetchCurrent(), fetchHistory()]);
            setCurrent(cur);
            setHistory(hist);
        } catch (e) {
            setError(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const status = current?.sellerApplicationStatus;
    const approvedRegistration = status === 'APPROVED' && current?.applicationType === 'REGISTRATION';
    const showForm = !current || status === 'REJECTED' || status === 'CANCELED';

    return (
        <div className="container mx-auto px-4 py-8 max-w-3xl">
            <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <FiBriefcase className="w-6 h-6 text-white"/>
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Стать продавцом</h1>
                    <p className="text-sm text-gray-500">Заявка рассматривается модератором</p>
                </div>
            </div>

            {loading ? (
                <LoadingState message="Загрузка заявки…"/>
            ) : error ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <FiAlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4"/>
                    <p className="text-gray-700 mb-6">{getSellerApiErrorMessage(error)}</p>
                    <button
                        onClick={load}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                        <FiRefreshCw className="w-4 h-4"/>
                        Повторить
                    </button>
                </div>
            ) : (
                <div className="space-y-6">
                    {current && (
                        <section>
                            <h2 className="text-sm font-semibold text-gray-600 mb-2">Последняя заявка</h2>
                            <ApplicationDetails application={current}/>
                        </section>
                    )}

                    {approvedRegistration && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex gap-3">
                            <FiCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5"/>
                            <p className="text-green-800">
                                Аккаунт продавца создан. На <b>{current.email}</b> отправлено письмо со ссылкой для
                                установки пароля. Выйдите и войдите под этим email, чтобы открыть кабинет продавца.
                            </p>
                        </div>
                    )}

                    {status === 'REJECTED' && (
                        <p className="text-sm text-gray-600">Заявка отклонена. Исправьте данные и подайте новую заявку.</p>
                    )}

                    {showForm && <RegistrationForm onSubmitted={load}/>}

                    {history.length > 0 && (
                        <section>
                            <h2 className="text-sm font-semibold text-gray-600 mb-2">История заявок</h2>
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                                {history.map((a) => (
                                    <div key={a.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="font-medium text-gray-800">
                                                {getApplicationTypeLabel(a.applicationType)} · {a.sellerName}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {formatMoscowDateTime(a.createdAt, 'DD.MM.YYYY HH:mm')}
                                            </p>
                                            {a.moderatorComment && (
                                                <p className="text-sm text-gray-600 mt-1">Комментарий: {a.moderatorComment}</p>
                                            )}
                                        </div>
                                        <ApplicationStatusBadge status={a.sellerApplicationStatus}/>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
};

export default SellerApplicationPage;
