
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';

import ScrollToTop from './components/ScrollToTop';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/customer/home/Home';
import Products from './pages/customer/products/Products';
import ProductDetail from './pages/customer/products/ProductDetail';
import Cart from './pages/customer/carts/Cart';
import Checkout from './pages/customer/checkout/Checkout';
import Notifications from './pages/customer/notifications/Notifications';
import ShipmentDetail from './pages/customer/shipments/ShipmentDetail';
import MyReviews from './pages/customer/reviews/MyReviews';

import Dashboard from './pages/admin/dashboard/Dashboard';

import ProtectedRoute from './routes/ProtectedRoute';
import CustomerLayout from './components/layout/customer/CustomerLayout';
import AdminLayout from './components/layout/admin/AdminLayout';

import OrderHistory from './pages/customer/orders/OrderHistory';
import OrderDetail from './pages/customer/orders/OrderDetail';

import Profile from './pages/customer/profile/Profile';
import WishList from './pages/customer/wishlist/WishList';
import PaymentResult from './pages/customer/payments/PaymentResult';

import AdminProducts from './pages/admin/products/Products';
import AdminProductForm from './pages/admin/products/ProductForm';
import AdminProductDetail from './pages/admin/products/ProductDetail';

import AdminCategories from './pages/admin/categories/Categories';
import AdminCategoryForm from './pages/admin/categories/CategoryForm';

import AdminBrands from './pages/admin/brands/Brands';
import AdminBrandForm from './pages/admin/brands/BrandForm';

import AdminOrders from './pages/admin/orders/Orders';
import AdminOrderDetail from './pages/admin/orders/OrderDetail';

import AdminInventories from './pages/admin/inventories/Inventories';
import AdminInventoryForm from './pages/admin/inventories/InventoryForm';
import AdminInventoryDetail from './pages/admin/inventories/InventoryDetail';

import AdminWarehouses from './pages/admin/warehouses/Warehouses';
import AdminWarehouseForm from './pages/admin/warehouses/WarehouseForm';
import AdminWarehouseDetail from './pages/admin/warehouses/WarehouseDetail';

import AdminStockMovements from './pages/admin/stock movements/StockMovements';
import AdminStockMovementForm from './pages/admin/stock movements/StockMovementForm';
import AdminStockMovementDetail from './pages/admin/stock movements/StockMovementDetail';

import AdminUsers from './pages/admin/users/Users';
import AdminUserDetail from './pages/admin/users/UserDetail';

import AdminCoupons from './pages/admin/coupons/Coupons';
import AdminCouponForm from './pages/admin/coupons/CouponForm';
import AdminCouponDetail from './pages/admin/coupons/CouponDetail';

import AdminReviews from './pages/admin/reviews/Reviews';
import AdminReviewDetail from './pages/admin/reviews/ReviewDetail';

import AdminPayments from './pages/admin/payments/Payments';
import AdminPaymentDetail from './pages/admin/payments/PaymentDetail';

import AdminShipments from './pages/admin/shipments/Shipments';
import AdminShipmentDetail from './pages/admin/shipments/ShipmentDetail';

import AdminNotifications from './pages/admin/notifications/Notifications';
import AdminSuppliers from './pages/admin/suppliers/Suppliers';

import useAuthStore from './stores/authStore';

import './App.css';

function GuestRoute({ children }) {
    const accessToken = useAuthStore((state) => state.accessToken);
    const roles = useAuthStore((state) => state.roles);
    const location = useLocation();

    if (!accessToken) {
        return children;
    }

    const isAdmin = roles.includes('ADMIN');
    const isCustomer = roles.includes('CUSTOMER');

    // Tài khoản có cả hai quyền:
    // Cho phép vào Login để lựa chọn giao diện.
    if (isAdmin && isCustomer) {
        if (location.pathname === '/register') {
            return <Navigate to="/login" replace />;
        }

        return children;
    }

    // Chỉ có quyền ADMIN.
    if (isAdmin) {
        return <Navigate to="/admin" replace />;
    }

    // Chỉ có quyền CUSTOMER.
    if (isCustomer) {
        return <Navigate to="/" replace />;
    }

    return <Navigate to="/" replace />;
}

function App() {
    return (
        <>
           <ScrollToTop />
            <Routes>
                {/* Guest Routes */}
                <Route
                    path="/login"
                    element={
                        <GuestRoute>
                            <Login />
                        </GuestRoute>
                    }
                />

                <Route
                    path="/register"
                    element={
                        <GuestRoute>
                            <Register />
                        </GuestRoute>
                    }
                />

                {/* Public Customer Routes */}
                <Route element={<CustomerLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/products/:id" element={<ProductDetail />} />
                </Route>

                {/* Protected Customer Routes */}
                <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
                    <Route element={<CustomerLayout />}>
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/orders" element={<OrderHistory />} />
                        <Route path="/orders/:id" element={<OrderDetail />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/wishlist" element={<WishList />} />
                        <Route path="/notifications" element={<Notifications />} />
                        <Route path="/shipment/:id" element={<ShipmentDetail />} />
                        <Route path="/my-reviews" element={<MyReviews />} />
                        <Route path="/payment/result" element={<PaymentResult />} />
                    </Route>
                </Route>

                {/* Admin Routes */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                    <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<Dashboard />} />

                        <Route path="products" element={<AdminProducts />} />
                        <Route path="products/new" element={<AdminProductForm />} />
                        <Route path="products/:id" element={<AdminProductDetail />} />
                        <Route path="products/:id/edit" element={<AdminProductForm />} />

                        <Route path="categories" element={<AdminCategories />} />
                        <Route path="categories/new" element={<AdminCategoryForm />} />
                        <Route path="categories/:id/edit" element={<AdminCategoryForm />} />

                        <Route path="brands" element={<AdminBrands />} />
                        <Route path="brands/new" element={<AdminBrandForm />} />
                        <Route path="brands/:id/edit" element={<AdminBrandForm />} />

                        <Route path="orders" element={<AdminOrders />} />
                        <Route path="orders/:id" element={<AdminOrderDetail />} />

                        <Route path="inventories" element={<AdminInventories />} />
                        <Route path="inventories/new" element={<AdminInventoryForm />} />
                        <Route path="inventories/:id" element={<AdminInventoryDetail />} />


                        {/* Warehouse Routes */}
                        <Route path="warehouses" element={<AdminWarehouses />} />
                        <Route path="warehouses/new" element={<AdminWarehouseForm />} />
                        <Route path="warehouses/:id" element={<AdminWarehouseDetail />} />


                        <Route path="stock-movements" element={<AdminStockMovements />} />
                        <Route path="stock-movements/new" element={<AdminStockMovementForm />} />
                        <Route path="stock-movements/:id" element={<AdminStockMovementDetail />} />

                        <Route path="users" element={<AdminUsers />} />
                        <Route path="users/:id" element={<AdminUserDetail />} />

                        <Route path="coupons" element={<AdminCoupons />} />
                        <Route path="coupons/create" element={<AdminCouponForm />} />
                        <Route path="coupons/:id" element={<AdminCouponDetail />} />

                        <Route path="reviews" element={<AdminReviews />} />
                        <Route path="reviews/:id" element={<AdminReviewDetail />} />

                        <Route path="payments" element={<AdminPayments />} />
                        <Route path="payments/:id" element={<AdminPaymentDetail />} />

                        <Route path="shipments" element={<AdminShipments />} />
                        <Route path="shipments/:id" element={<AdminShipmentDetail />} />

                        <Route path="notifications" element={<AdminNotifications />} />
                        <Route path="suppliers" element={<AdminSuppliers />} />
                    </Route>
                </Route>
            </Routes>

            <Toaster
                position="bottom-right"
                toastOptions={{ duration: 3000 }}
            />

            <ToastContainer
                position="bottom-right"
                autoClose={3000}
            />
        </>
    );
}

export default App;
