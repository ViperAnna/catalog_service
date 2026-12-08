import React from 'react';
import {Link} from 'react-router-dom';
import {FiChevronRight} from 'react-icons/fi';
import {useModerationStore} from '../../store/useModerationStore';
import LoadingState from '../../components/LoadingState';
import {EmptyBlock, ErrorBlock, ModerationLayout} from '../../components/moderation/ModerationLayout';
import {useLoad} from '../../components/moderation/useLoad';
import {getSellerApiErrorMessage} from '../../utils/sellerApiError';
import {formatMoscowDateTime} from '../../utils/formatDate';

// Очередь заявок на изменение магазинов.
const ModeratorStoreChangesPage = () => {
    const fetchPending = useModerationStore((s) => s.fetchPendingStoreChanges);
    const {data, loading, error, reload} = useLoad(fetchPending);
    const items = data ?? [];

    return (
        <ModerationLayout>
            {loading ? (
                <LoadingState message="Загрузка заявок…"/>
            ) : error ? (
                <ErrorBlock message={getSellerApiErrorMessage(error, 'review')} onRetry={reload}/>
            ) : items.length === 0 ? (
                <EmptyBlock message="Заявок на изменение магазинов нет"/>
            ) : (
                <div className="space-y-3">
                    {items.map((r) => (
                        <Link
                            key={r.id}
                            to={`/moderator/store-changes/${r.id}`}
                            className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200 transition-all">
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 truncate">{r.storeName || '—'}</p>
                                <p className="text-sm text-gray-500">
                                    Магазин № {r.storeId} · заявка № {r.id} · подана {formatMoscowDateTime(r.createdAt, 'DD.MM.YYYY HH:mm')}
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

export default ModeratorStoreChangesPage;
