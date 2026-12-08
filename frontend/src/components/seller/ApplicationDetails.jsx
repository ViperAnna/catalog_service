import React from 'react';
import {formatMoscowDateTime} from '../../utils/formatDate';
import {
    getApplicationStatusColor,
    getApplicationStatusLabel,
    getApplicationTypeLabel,
} from '../../utils/sellerLabels';

const DATE_FORMAT = 'DD.MM.YYYY HH:mm';

export const ApplicationStatusBadge = ({status}) => (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getApplicationStatusColor(status)}`}>
        {getApplicationStatusLabel(status)}
    </span>
);

const Row = ({label, value}) => (
    <div>
        <dt className="text-xs text-gray-500">{label}</dt>
        <dd className="text-gray-800 break-words">{value || '—'}</dd>
    </div>
);

// Данные заявки продавца (SellerApplicationResponse): для заявителя и модератора.
const ApplicationDetails = ({application}) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
                <p className="font-semibold text-gray-800">{getApplicationTypeLabel(application.applicationType)}</p>
                <p className="text-sm text-gray-500">
                    Подана {formatMoscowDateTime(application.createdAt, DATE_FORMAT)}
                    {application.updatedAt && application.updatedAt !== application.createdAt &&
                        ` · обновлена ${formatMoscowDateTime(application.updatedAt, DATE_FORMAT)}`}
                </p>
            </div>
            <ApplicationStatusBadge status={application.sellerApplicationStatus}/>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Row label="Название продавца" value={application.sellerName}/>
            <Row label="ИНН" value={application.inn}/>
            <Row label="Телефон" value={application.phoneNumber}/>
            <Row label="Email" value={application.email}/>
            <Row label="Расчетный счет" value={application.paymentAccount}/>
        </dl>
        {application.moderatorComment && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500">Комментарий модератора</p>
                <p className="text-gray-800 whitespace-pre-line">{application.moderatorComment}</p>
            </div>
        )}
    </div>
);

export default ApplicationDetails;
