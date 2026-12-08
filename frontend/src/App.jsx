import React from 'react';
import {BrowserRouter as Router, Route, Routes} from 'react-router-dom';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage/index.jsx';
import ProductsPage from './pages/ProductsPage/index.jsx';
import ProductPage from './pages/ProductPage/index.jsx';
import ProfilePage from './pages/ProfilePage/index.jsx';
import WishlistsPage from './pages/WishlistsPage/index.jsx';
import WishlistDetailPage from './pages/WishlistDetailPage/index.jsx';
import AdminUsersPage from './pages/AdminUsersPage/index.jsx';
import CartPage from './pages/CartPage/index.jsx';
import OrdersPage from './pages/OrdersPage/index.jsx';
import OrderDetailPage from './pages/OrderDetailPage/index.jsx';
import SellerApplicationPage from './pages/SellerApplicationPage/index.jsx';
import SellerCabinetPage from './pages/SellerCabinetPage/index.jsx';
import SellerStorePage from './pages/SellerStorePage/index.jsx';
import ModeratorApplicationsPage from './pages/ModeratorApplicationsPage/index.jsx';
import ModeratorApplicationDetailPage from './pages/ModeratorApplicationDetailPage/index.jsx';
import ModeratorStoreChangesPage from './pages/ModeratorStoreChangesPage/index.jsx';
import ModeratorStoreChangeDetailPage from './pages/ModeratorStoreChangeDetailPage/index.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ToasterConfig from './components/ui/ToasterConfig';

const App = () => {
    return (
        <Router>
            <div className="min-h-screen bg-gray-50">
                <Header/>
                <main>
                    <Routes>
                        <Route path="/" element={<HomePage/>}/>
                        <Route path="/categories/:id" element={<CategoryPage/>}/>
                        <Route path="/products" element={<ProductsPage/>}/>
                        <Route path="/products/:id" element={<ProductPage/>}/>
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute requiredRole="USER">
                                    <ProfilePage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/wishlists"
                            element={
                                <ProtectedRoute requiredRole="USER" forbiddenRole="SELLER">
                                    <WishlistsPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/wishlists/:id"
                            element={
                                <ProtectedRoute requiredRole="USER" forbiddenRole="SELLER">
                                    <WishlistDetailPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/cart"
                            element={
                                <ProtectedRoute requiredRole="USER" forbiddenRole="SELLER">
                                    <CartPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/orders"
                            element={
                                <ProtectedRoute requiredRole="USER" forbiddenRole="SELLER">
                                    <OrdersPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/orders/:id"
                            element={
                                <ProtectedRoute requiredRole="USER" forbiddenRole="SELLER">
                                    <OrderDetailPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/seller-application"
                            element={
                                <ProtectedRoute requiredRole="USER" forbiddenRole="SELLER">
                                    <SellerApplicationPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/seller"
                            element={
                                <ProtectedRoute requiredRole="SELLER">
                                    <SellerCabinetPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/seller/stores/:id"
                            element={
                                <ProtectedRoute requiredRole="SELLER">
                                    <SellerStorePage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/moderator/applications"
                            element={
                                <ProtectedRoute requiredRole="MODERATOR">
                                    <ModeratorApplicationsPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/moderator/applications/:id"
                            element={
                                <ProtectedRoute requiredRole="MODERATOR">
                                    <ModeratorApplicationDetailPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/moderator/store-changes"
                            element={
                                <ProtectedRoute requiredRole="MODERATOR">
                                    <ModeratorStoreChangesPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/moderator/store-changes/:id"
                            element={
                                <ProtectedRoute requiredRole="MODERATOR">
                                    <ModeratorStoreChangeDetailPage/>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/users"
                            element={
                                <ProtectedRoute requiredRole="ADMIN">
                                    <AdminUsersPage/>
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </main>
                <Footer/>
                <ToasterConfig/>
            </div>
        </Router>
    );
};

export default App;
