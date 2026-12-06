
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Tags,
    Tag,
    ShoppingBag,
    CreditCard,
    Truck,
    Warehouse,
    ArrowLeftRight,
    Users,
    MessageSquare,
    Bell,
    Store,
    LogOut,
} from 'lucide-react';

import { toast } from 'react-hot-toast';
import useAuthStore from '../../../stores/authStore';

import './AdminLayout.css';

const menuGroups = [
    {
        title: 'TỔNG QUAN',
        items: [
            { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
        ],
    },
    {
        title: 'DANH MỤC SẢN PHẨM',
        items: [
            { label: 'Sản phẩm', path: '/admin/products', icon: Package },
            { label: 'Danh mục', path: '/admin/categories', icon: Tags },
            { label: 'Thương hiệu', path: '/admin/brands', icon: Tag },
        ],
    },
    {
        title: 'KINH DOANH',
        items: [
            { label: 'Đơn hàng', path: '/admin/orders', icon: ShoppingBag },
            { label: 'Thanh toán', path: '/admin/payments', icon: CreditCard },
            { label: 'Vận chuyển', path: '/admin/shipments', icon: Truck },
            { label: 'Mã giảm giá', path: '/admin/coupons', icon: Tag },
        ],
    },
    {
        title: 'KHO HÀNG',
        items: [
            { label: 'Tồn kho', path: '/admin/inventories', icon: Warehouse },
            { label: 'Kho hàng', path: '/admin/warehouses', icon: Warehouse },
            {
                label: 'Lịch sử xuất nhập kho',
                path: '/admin/stock-movements',
                icon: ArrowLeftRight,
            },
            { label: 'Nhà cung cấp', path: '/admin/suppliers', icon: Store },
        ],
    },
    {
        title: 'KHÁCH HÀNG',
        items: [
            { label: 'Người dùng', path: '/admin/users', icon: Users },
            { label: 'Đánh giá', path: '/admin/reviews', icon: MessageSquare },
            { label: 'Thông báo', path: '/admin/notifications', icon: Bell },
        ],
    },
];

function AdminLayout() {
    const navigate = useNavigate();

    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/login', { replace: true });
    };

    const handleGoToStore = () => {
        navigate('/');
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <div className="admin-brand-icon">
                        <Package size={22} />
                    </div>

                    <div>
                        <h2>Computer Store</h2>
                        <span>ADMIN PANEL</span>
                    </div>
                </div>

                <nav className="admin-navigation">
                    {menuGroups.map((group) => (
                        <div className="admin-menu-group" key={group.title}>
                            <p className="admin-menu-title">{group.title}</p>

                            {group.items.map((item) => {
                                const Icon = item.icon;

                                if (!item.path) {
                                    return (
                                        <div
                                            className="admin-menu-item admin-menu-disabled"
                                            key={item.label}
                                            title="Chức năng sẽ được triển khai"
                                        >
                                            <Icon size={18} />
                                            <span>{item.label}</span>
                                        </div>
                                    );
                                }

                                return (
                                    <NavLink
                                        to={item.path}
                                        end
                                        key={item.path}
                                        className={({ isActive }) =>
                                            `admin-menu-item ${isActive ? 'active' : ''}`
                                        }
                                    >
                                        <Icon size={18} />
                                        <span>{item.label}</span>
                                    </NavLink>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <span>Computer Store</span>
                    <small>Administration System</small>
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-header">
                    <div>
                        <h3>Administration</h3>
                        <span>Quản lý hệ thống Computer Store</span>
                    </div>

                    <div className="admin-header-actions">
                        <div className="admin-user">
                            <div className="admin-user-avatar">
                                {user?.username?.charAt(0).toUpperCase() || 'A'}
                            </div>

                            <div className="admin-user-info">
                                <strong>{user?.username || 'Administrator'}</strong>
                                <span>{user?.email || 'Admin'}</span>
                            </div>
                        </div>

                        <button
                            className="admin-store-button"
                            onClick={handleGoToStore}
                            title="Quay về cửa hàng"
                        >
                            <Store size={17} />
                            <span>Xem cửa hàng</span>
                        </button>

                        <button
                            className="admin-logout-button"
                            onClick={handleLogout}
                            title="Đăng xuất"
                        >
                            <LogOut size={17} />
                            <span>Logout</span>
                        </button>
                    </div>
                </header>

                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
