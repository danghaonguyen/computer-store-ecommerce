
import { Link } from 'react-router-dom';

import {
  Package,
  ShoppingCart,
  Users,
  Warehouse,
  Tags,
  Tag,
  CreditCard,
  Truck,
  MessageSquare,
} from 'lucide-react';

import useAuthStore from '../../../stores/authStore';
import './Dashboard.css';

const modules = [
  {
    title: 'Sản phẩm',
    description: 'Quản lý sản phẩm, hình ảnh, thuộc tính và phiên bản.',
    icon: Package,
    path: '/admin/products',
  },
  {
    title: 'Đơn hàng',
    description: 'Theo dõi và cập nhật trạng thái đơn hàng.',
    icon: ShoppingCart,
    path: '/admin/orders',
  },
  {
    title: 'Người dùng',
    description: 'Quản lý tài khoản, trạng thái và quyền người dùng.',
    icon: Users,
    path: '/admin/users',
  },
  {
    title: 'Kho hàng',
    description: 'Theo dõi tồn kho và quản lý các kho hàng.',
    icon: Warehouse,
    path: '/admin/warehouses',
  },
  {
    title: 'Danh mục',
    description: 'Quản lý danh mục sản phẩm trong cửa hàng.',
    icon: Tags,
    path: '/admin/categories',
  },
  {
    title: 'Thương hiệu',
    description: 'Quản lý các thương hiệu sản phẩm.',
    icon: Tag,
    path: '/admin/brands',
  },
  {
    title: 'Thanh toán',
    description: 'Theo dõi thông tin thanh toán và giao dịch.',
    icon: CreditCard,
    path: '/admin/payments',
  },
  {
    title: 'Vận chuyển',
    description: 'Quản lý thông tin vận chuyển đơn hàng.',
    icon: Truck,
    path: '/admin/shipments',
  },
  {
    title: 'Đánh giá',
    description: 'Theo dõi và quản lý đánh giá sản phẩm.',
    icon: MessageSquare,
    path: '/admin/reviews',
  },
];

function Dashboard() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="admin-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>
            Xin chào, {user?.username || 'Admin'}! Chào mừng bạn đến với hệ thống
            quản trị Computer Store.
          </p>
        </div>
      </div>

      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-welcome-label">
            ADMINISTRATION
          </span>

          <h2>Quản lý cửa hàng của bạn</h2>

          <p>
            Theo dõi và quản lý sản phẩm, đơn hàng, khách hàng
            cùng các hoạt động vận hành của cửa hàng tại đây.
          </p>
        </div>

        <div className="dashboard-welcome-icon">
          <Package size={64} />
        </div>
      </section>

      <section className="dashboard-modules">
        <div className="dashboard-section-heading">
          <h2>Quản lý hệ thống</h2>
          <p>Các phân hệ quản trị của Computer Store</p>
        </div>

        <div className="dashboard-module-grid">
          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <Link
                to={module.path}
                className="dashboard-module-card"
                key={module.path}
              >
                <div className="dashboard-module-icon">
                  <Icon size={22} />
                </div>

                <div className="dashboard-module-info">
                  <h3>{module.title}</h3>
                  <p>{module.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
