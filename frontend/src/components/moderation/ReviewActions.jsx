import React, {useState} from 'react';
import {toast} from 'react-hot-toast';
import {FiCheck, FiX} from 'react-icons/fi';
import ConfirmDialog from '../ui/ConfirmDialog';
import ReasonDialog from '../ui/ReasonDialog';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';

// Кнопки «Одобрить» (с подтверждением) и «Отклонить» (с обязательной причиной) для заявки PENDING.
// onDone — после успеха (переход в очередь); onConflict — после 409 (перечитать карточку).
const ReviewActions = ({approveMessage, onApprove, onReject, onDone, onConflict}) => {
    const [dialog, setDialog] = useState(null);

    const run = async (action, successText) => {
        try {
            await action();
            toast.success(successText);
            setDialog(null);
            onDone();
        } catch (err) {
            setDialog(null);
            toast.error(getSellerApiErrorMessage(err, 'review'));
            if (err?.status === 409) onConflict();
        }
    };

    return (
        <>
            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                <button
                    onClick={() => setDialog('reject')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 font-medium rounded-lg border border-red-300 text-red-600 hover:bg-red-50">
                    <FiX className="w-4 h-4"/>
                    Отклонить
                </button>
                <button
                    onClick={() => setDialog('approve')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
                    <FiCheck className="w-4 h-4"/>
                    Одобрить
                </button>
            </div>

            {dialog === 'approve' && (
                <ConfirmDialog
                    title="Одобрить заявку?"
                    message={approveMessage}
                    confirmLabel="Одобрить"
                    onConfirm={() => run(onApprove, 'Заявка одобрена')}
                    onCancel={() => setDialog(null)}
                />
            )}
            {dialog === 'reject' && (
                <ReasonDialog
                    title="Отклонить заявку"
                    message="Причина будет показана заявителю."
                    label="Причина отказа"
                    confirmLabel="Отклонить"
                    onConfirm={(reason) => run(() => onReject(reason), 'Заявка отклонена')}
                    onCancel={() => setDialog(null)}
                />
            )}
        </>
    );
};

export default ReviewActions;
