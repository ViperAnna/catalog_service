import React from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {FiArrowLeft} from 'react-icons/fi';
import {useModerationStore} from '../../store/useModerationStore';
import LoadingState from '../../components/LoadingState';
import {ApplicationStatusBadge} from '../../components/seller/ApplicationDetails';
import {ErrorBlock, ModerationLayout} from '../../components/moderation/ModerationLayout';
import ReviewActions from '../../components/moderation/ReviewActions';
import {useLoad} from '../../components/moderation/useLoad';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';
import {formatMoscowDateTime} from '../../utils/formatDate';

const Row = ({label, value}) => (
    <div>
        <dt className="text-xs text-gray-500">{label}</dt>
        <dd className="text-gray-800 break-words">{value || '—'}</dd>
    </div>
);

// Карточка заявки на изменение магазина. Текущие данные магазина модератору недоступны
// (GET /stores/{id} — только владельцу), поэтому показываются новые значения.
const ModeratorStoreChangeDetailPage = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const {fetchStoreChange, approveStoreChange, rejectStoreChange} = useModerationStore();
    const {data: request, loading, error, reload} = useLoad(() => fetchStoreChange(id), [id]);
    const notFound = error?.status === 404 || error?.status === 400;

    return (
        <ModerationLayout>
            <Link to="/moderator/store-changes" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-4">
                <FiArrowLeft className="w-4 h-4"/>
                К очереди заявок
            </Link>
            {loading ? (
                <LoadingState message="Загрузка заявки…"/>
            ) : error ? (
                <ErrorBlock
                    message={notFound ? 'Заявка не найдена' : getSellerApiErrorMessage(error, 'review')}
                    onRetry={notFound ? undefined : reload}
                />
            ) : request && (
                <>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <div>
                                <p className="font-semibold text-gray-800">Изменение магазина № {request.storeId}</p>
                                <p className="text-sm text-gray-500">
                                    Заявка № {request.id} · подана {formatMoscowDateTime(request.createdAt, 'DD.MM.YYYY HH:mm')}
                                </p>
                            </div>
                            <ApplicationStatusBadge status={request.status}/>
                        </div>
                        <p className="text-xs text-gray-500 mb-3">Новые значения</p>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Row label="Название" value={request.storeName}/>
                            <Row label="Email" value={request.email}/>
                            <Row label="Телефон" value={request.phoneNumber}/>
                            <Row label="Описание" value={request.description}/>
                        </dl>
                        {request.moderatorComment && (
                            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500">Комментарий модератора</p>
                                <p className="text-gray-800 whitespace-pre-line">{request.moderatorComment}</p>
                            </div>
                        )}
                    </div>
                    {request.status === 'PENDING' && (
                        <ReviewActions
                            approveMessage="Магазин получит новые данные из заявки."
                            onApprove={() => approveStoreChange(request.id)}
                            onReject={(reason) => rejectStoreChange(request.id, reason)}
                            onDone={() => navigate('/moderator/store-changes')}
                            onConflict={reload}
                        />
                    )}
                </>
            )}
        </ModerationLayout>
    );
};

export default ModeratorStoreChangeDetailPage;
