import React from 'react';
import {Link} from 'react-router-dom';
import {FiChevronRight} from 'react-icons/fi';
import {useModerationStore} from '../../store/useModerationStore';
import LoadingState from '../../components/LoadingState';
import {EmptyBlock, ErrorBlock, ModerationLayout} from '../../components/moderation/ModerationLayout';
import {useLoad} from '../../components/moderation/useLoad';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';
import {getApplicationTypeLabel} from '../../utils/sellerLabels';
import {formatMoscowDateTime} from '../../utils/formatDate';

// Очередь заявок продавцов (сервер отдает от старых к новым).
const ModeratorApplicationsPage = () => {
    const fetchPending = useModerationStore((s) => s.fetchPendingApplications);
    const {data, loading, error, reload} = useLoad(fetchPending);
    const items = data ?? [];

    return (
        <ModerationLayout>
            {loading ? (
                <LoadingState message="Загрузка заявок…"/>
            ) : error ? (
                <ErrorBlock message={getSellerApiErrorMessage(error, 'review')} onRetry={reload}/>
            ) : items.length === 0 ? (
                <EmptyBlock message="Заявок на рассмотрении нет"/>
            ) : (
                <div className="space-y-3">
                    {items.map((a) => (
                        <Link
                            key={a.id}
                            to={`/moderator/applications/${a.id}`}
                            className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200 transition-all">
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 whitespace-nowrap">
                                {getApplicationTypeLabel(a.applicationType)}
                            </span>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 truncate">{a.sellerName || '—'}</p>
                                <p className="text-sm text-gray-500">
                                    № {a.id} · подана {formatMoscowDateTime(a.createdAt, 'DD.MM.YYYY HH:mm')}
                                </p>
                            </div>
                            <FiChevronRight className="w-5 h-5 text-gray-400"/>
                        </Link>
                    ))}
                </div>
            )}
        </ModerationLayout>
    );
};

export default ModeratorApplicationsPage;
