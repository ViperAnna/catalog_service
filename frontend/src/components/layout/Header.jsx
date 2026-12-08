import React, {useEffect} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {FiGrid, FiPackage, FiUser, FiLogOut, FiHeart, FiUsers, FiShoppingBag, FiShoppingCart, FiShield, FiBriefcase} from 'react-icons/fi';
import {useAuthStore} from '../../store/useAuthStore';
import {useCartStore} from '../../store/useCartStore';

const Header = () => {
    const location = useLocation();
    const authEnabled = useAuthStore((s) => s.authEnabled);
    const authenticated = useAuthStore((s) => s.authenticated);
    const profile = useAuthStore((s) => s.profile);
    const hasRole = useAuthStore((s) => s.hasRole);
    const login = useAuthStore((s) => s.login);
    const logout = useAuthStore((s) => s.logout);

    const displayName = profile?.firstName || profile?.username || 'Профиль';

    const isBuyer = useAuthStore((s) => s.isBuyer);

    const showBuyerLinks = !authEnabled || (authenticated && isBuyer());
    const showProfileLink = authenticated && hasRole('USER');
    const showAdminLinks = !authEnabled || (authenticated && hasRole('ADMIN'));
    const showModeratorLinks = !authEnabled || (authenticated && hasRole('MODERATOR'));
    const showSellerLinks = !authEnabled || (authenticated && hasRole('SELLER'));

    // Счетчик корзины: загрузка один раз; при ошибке счетчик просто скрыт (design.md D6).
    const cartCount = useCartStore((s) => s.cart.itemsCount);
    const ensureCart = useCartStore((s) => s.ensureCart);
    useEffect(() => {
        if (showBuyerLinks) ensureCart();
    }, [showBuyerLinks, ensureCart]);

    const navLinks = [
        {to: '/', label: 'Категории', icon: FiGrid},
        {to: '/products', label: 'Товары', icon: FiPackage},
        ...(showBuyerLinks ? [{to: '/wishlists', label: 'Списки желаний', icon: FiHeart}] : []),
        ...(showBuyerLinks ? [{to: '/orders', label: 'Мои заказы', icon: FiShoppingBag}] : []),
        ...(showSellerLinks ? [{to: '/seller', label: 'Кабинет продавца', icon: FiBriefcase}] : []),
        ...(showModeratorLinks ? [{to: '/moderator', label: 'Модерация', icon: FiShield, href: '/moderator/applications'}] : []),
        ...(showAdminLinks ? [{to: '/admin/users', label: 'Пользователи', icon: FiUsers}] : []),
    ];

    return (
        <nav className="bg-white shadow-lg border-b border-green-100">
            <div className="container mx-auto px-4 py-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-8">
                        <Link to="/" className="flex items-center space-x-3">
                            <div
                                className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                                <span className="text-white font-bold text-lg">MM</span>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-800">MiniMarket</h1>
                                <p className="text-sm text-emerald-600">Экологичные покупки</p>
                            </div>
                        </Link>

                        <div className="hidden md:flex items-center space-x-1">
                            {navLinks.map(({to, label, icon: Icon, href}) => {
                                const isActive = to === '/'
                                    ? location.pathname === '/'
                                    : location.pathname === to || location.pathname.startsWith(`${to}/`);
                                return (
                                    <Link
                                        key={to}
                                        to={href || to}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                                            isActive
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4"/>
                                        {label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                    {showBuyerLinks && (
                        <Link
                            to="/cart"
                            title="Корзина"
                            className={`relative flex items-center p-2 rounded-lg transition-colors ${
                                location.pathname.startsWith('/cart')
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}>
                            <FiShoppingCart className="w-5 h-5"/>
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[1.25rem] h-5 px-1 rounded-full bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                    )}
                    {authEnabled && authenticated ? (
                        <div className="flex items-center gap-2">
                            {showProfileLink ? (
                                <Link
                                    to="/profile"
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition-colors">
                                    <FiUser className="w-4 h-4"/>
                                    <span className="hidden sm:inline max-w-[140px] truncate">{displayName}</span>
                                </Link>
                            ) : (
                                <span className="flex items-center gap-2 px-4 py-2 font-medium text-gray-700">
                                    <FiUser className="w-4 h-4"/>
                                    <span className="hidden sm:inline max-w-[140px] truncate">{displayName}</span>
                                </span>
                            )}
                            <button
                                onClick={logout}
                                title="Выйти"
                                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors">
                                <FiLogOut className="w-4 h-4"/>
                                <span className="hidden md:inline">Выйти</span>
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={login}
                            className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-300 shadow-md hover:shadow-lg">
                            Войти
                        </button>
                    )}
                    </div>
                </div>

                <div className="flex md:hidden items-center space-x-1 mt-3 pt-3 border-t border-gray-100 overflow-x-auto">
                    {navLinks.map(({to, label, icon: Icon, href}) => {
                        const isActive = to === '/'
                            ? location.pathname === '/'
                            : location.pathname === to || location.pathname.startsWith(`${to}/`);
                        return (
                            <Link
                                key={to}
                                to={href || to}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                                    isActive
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                <Icon className="w-4 h-4"/>
                                {label}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};

export default Header;
