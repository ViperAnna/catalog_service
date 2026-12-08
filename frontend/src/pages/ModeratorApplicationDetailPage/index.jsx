import React from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {FiArrowLeft} from 'react-icons/fi';
import {useModerationStore} from '../../store/useModerationStore';
import LoadingState from '../../components/LoadingState';
import ApplicationDetails from '../../components/seller/ApplicationDetails';
import {ErrorBlock, ModerationLayout} from '../../components/moderation/ModerationLayout';
import ReviewActions from '../../components/moderation/ReviewActions';
import {useLoad} from '../../components/moderation/useLoad';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';

const APPROVE_MESSAGES = {
    REGISTRATION: 'Будет создан продавец и отдельный аккаунт продавца; на email заявки уйдет письмо для установки пароля.',
    UPDATE: 'Данные продавца будут заменены данными заявки.',
    DELETION: 'Продавец, его магазины, товары и аккаунт продавца будут удалены. Действие необратимо.',
    UNBLOCK: 'Продавец будет разблокирован.',
};

const ModeratorApplicationDetailPage = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const {fetchApplication, approveApplication, rejectApplication} = useModerationStore();
    const {data: application, loading, error, reload} = useLoad(() => fetchApplication(id), [id]);
    const notFound = error?.status === 404 || error?.status === 400;

    return (
        <ModerationLayout>
            <Link to="/moderator/applications" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-4">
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
            ) : application && (
                <>
                    <p className="text-sm text-gray-500 mb-2">Заявка № {application.id}</p>
                    <ApplicationDetails application={application}/>
                    {application.sellerApplicationStatus === 'PENDING' && (
                        <ReviewActions
                            approveMessage={APPROVE_MESSAGES[application.applicationType] || 'Заявка будет одобрена.'}
                            onApprove={() => approveApplication(application.id)}
                            onReject={(reason) => rejectApplication(application.id, reason)}
                            onDone={() => navigate('/moderator/applications')}
                            onConflict={reload}
                        />
                    )}
                </>
            )}
        </ModerationLayout>
    );
};

export default ModeratorApplicationDetailPage;
