import React, {useState} from 'react';
import {FiAlertCircle} from 'react-icons/fi';
import {
    hasErrors,
    trimFields,
    validateEmail,
    validateOptionalText,
    validatePhone,
    validateRequiredText,
} from '../../utils/sellerValidation';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';

const EMPTY = {storeName: '', description: '', email: '', phoneNumber: ''};

// Форма магазина: создание (email и телефон обязательны) и изменение (обязательно только название).
// onSubmit получает обрезанные значения; ошибки сервера показываются внутри формы, форма остается заполненной.
const StoreForm = ({initial, mode = 'create', submitLabel, onSubmit, onCancel}) => {
    const [form, setForm] = useState({...EMPTY, ...trimNulls(initial)});
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [serverError, setServerError] = useState(null);
    const isCreate = mode === 'create';

    const validate = (f) => ({
        storeName: validateRequiredText(f.storeName, 100, 'Название'),
        description: validateOptionalText(f.description, 255, 'Описание'),
        email: validateEmail(f.email, {required: isCreate, max: 100}),
        phoneNumber: !isCreate && !f.phoneNumber.trim() ? null : validatePhone(f.phoneNumber),
    });

    const change = (e) => {
        const {name, value} = e.target;
        setForm((f) => ({...f, [name]: value}));
        if (errors[name]) setErrors((er) => ({...er, [name]: null}));
    };

    const submit = async (e) => {
        e.preventDefault();
        const found = validate(form);
        setErrors(found);
        if (hasErrors(found) || busy) return;
        setBusy(true);
        setServerError(null);
        try {
            const values = trimFields(form);
            // Пустые необязательные поля не отправляются
            const payload = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ''));
            await onSubmit(payload);
        } catch (err) {
            setServerError(getSellerApiErrorMessage(err, 'cabinet'));
        } finally {
            setBusy(false);
        }
    };

    const field = (name, label, props = {}) => (
        <div>
            <label htmlFor={`store-${name}`} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
                id={`store-${name}`}
                name={name}
                value={form[name]}
                onChange={change}
                disabled={busy}
                {...props}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${errors[name] ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors[name] && <p className="text-xs text-red-600 mt-1">{errors[name]}</p>}
        </div>
    );

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field('storeName', 'Название магазина', {maxLength: 100})}
                {field('email', isCreate ? 'Email магазина' : 'Email магазина (необязательно)', {type: 'email', maxLength: 100})}
                {field('phoneNumber', isCreate ? 'Телефон' : 'Телефон (необязательно)', {placeholder: '+79991234567', inputMode: 'tel', maxLength: 12})}
            </div>
            <div>
                <label htmlFor="store-description" className="block text-sm font-medium text-gray-700 mb-1">Описание (необязательно)</label>
                <textarea
                    id="store-description"
                    name="description"
                    value={form.description}
                    onChange={change}
                    disabled={busy}
                    rows={3}
                    maxLength={255}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${errors.description ? 'border-red-400' : 'border-gray-300'}`}
                />
                {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
            </div>
            {serverError && (
                <p className="text-sm text-red-600 flex items-center gap-2">
                    <FiAlertCircle className="w-4 h-4 flex-shrink-0"/>
                    {serverError}
                </p>
            )}
            <div className="flex justify-end gap-3">
                {onCancel && (
                    <button type="button" onClick={onCancel} disabled={busy}
                            className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-100 rounded-lg disabled:opacity-50">
                        Отмена
                    </button>
                )}
                <button type="submit" disabled={busy}
                        className="px-5 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                    {busy ? 'Отправляем…' : submitLabel}
                </button>
            </div>
        </form>
    );
};

const trimNulls = (obj = {}) =>
    Object.fromEntries(Object.entries(obj || {}).filter(([k]) => k in EMPTY).map(([k, v]) => [k, v ?? '']));

export default StoreForm;
