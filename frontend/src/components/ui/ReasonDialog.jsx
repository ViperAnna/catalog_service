import React, {useState} from 'react';
import {FiMessageSquare} from 'react-icons/fi';

// Диалог с обязательной причиной (отказ модератора, заявки продавца на удаление и разблокировку).
// Пустая причина не отправляется; длина ограничена maxLength.
const ReasonDialog = ({
    title,
    message,
    label = 'Причина',
    confirmLabel = 'Отправить',
    cancelLabel = 'Отмена',
    maxLength = 500,
    onConfirm,
    onCancel,
}) => {
    const [reason, setReason] = useState('');
    const [busy, setBusy] = useState(false);
    const [touched, setTouched] = useState(false);
    const trimmed = reason.trim();
    const error = touched && !trimmed ? 'Укажите причину' : null;

    const handleConfirm = async () => {
        setTouched(true);
        if (!trimmed || busy) return;
        setBusy(true);
        try {
            await onConfirm(trimmed);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={busy ? undefined : onCancel}>
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                        <FiMessageSquare className="w-6 h-6 text-amber-600"/>
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">{title}</h2>
                </div>
                {message && <p className="text-gray-600 mb-4">{message}</p>}
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value.slice(0, maxLength))}
                    onBlur={() => setTouched(true)}
                    rows={4}
                    disabled={busy}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${error ? 'border-red-400' : 'border-gray-300'}`}
                />
                <div className="flex justify-between text-xs mt-1 mb-5">
                    <span className="text-red-600">{error}</span>
                    <span className="text-gray-400">{reason.length}/{maxLength}</span>
                </div>
                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        disabled={busy}
                        className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50">
                        {cancelLabel}
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={busy || !trimmed}
                        className="px-5 py-2.5 font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-colors">
                        {busy ? 'Выполняется…' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReasonDialog;
