import React from 'react';
import {Link, useLocation} from 'react-router-dom';
import {FiAlertCircle, FiRefreshCw, FiShield} from 'react-icons/fi';

const TABS = [
    {to: '/moderator/applications', label: 'Заявки продавцов'},
    {to: '/moderator/store-changes', label: 'Изменения магазинов'},
];

// Заголовок и вкладки экранов модерации.
export const ModerationLayout = ({children}) => {
    const location = useLocation();
    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <FiShield className="w-6 h-6 text-white"/>
                </div>
                <h1 className="text-2xl font-bold text-gray-800">Модерация</h1>
            </div>
            <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
                {TABS.map(({to, label}) => {
                    const active = location.pathname.startsWith(to);
                    return (
                        <Link
                            key={to}
                            to={to}
                            className={`px-4 py-2 -mb-px border-b-2 font-medium whitespace-nowrap transition-colors ${
                                active ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-gray-500 hover:text-gray-800'
                            }`}>
                            {label}
                        </Link>
                    );
                })}
            </div>
            {children}
        </div>
    );
};

export const ErrorBlock = ({message, onRetry, children}) => (
    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
        <FiAlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4"/>
        <p className="text-gray-700 mb-6">{message}</p>
        {onRetry && (
            <button
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                <FiRefreshCw className="w-4 h-4"/>
                Повторить
            </button>
        )}
        {children}
    </div>
);

export const EmptyBlock = ({message}) => (
    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
        <FiShield className="w-12 h-12 text-gray-300 mx-auto mb-4"/>
        <p className="text-gray-500">{message}</p>
    </div>
);
