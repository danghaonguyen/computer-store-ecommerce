
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Eye,
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';

import adminOrderService from '../../../services/admin/adminOrderService';
import './Orders.css';

const statusLabels = {
    PENDING: 'Chờ xác nhận',
    CONFIRMED: 'Đã xác nhận',
    PROCESSING: 'Đang xử lý',
    SHIPPED: 'Đang giao hàng',
    DELIVERED: 'Đã giao hàng',
};

const PAGE_SIZE_OPTIONS = [5, 10, 15];

const STORAGE_KEYS = {
    currentPage: 'adminOrdersCurrentPage',
    pageSize: 'adminOrdersPageSize',
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(Number(value || 0));
};

const formatDate = (value) => {
    if (!value) return '—';

    return new Date(value).toLocaleString('vi-VN');
};

function getErrorMessage(error) {
    const detail = error.response?.data?.detail;

    if (typeof detail === 'string') return detail;

    if (Array.isArray(detail)) {
        return detail.map((item) => item.msg).join(', ');
    }

    return 'Không thể tải danh sách đơn hàng.';
}

function getPaginationItems(currentPage, totalPages) {
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages + 2) {
        return Array.from(
            { length: totalPages },
            (_, index) => index + 1
        );
    }

    const pages = [];

    let startPage = Math.max(2, currentPage - 1);
    let endPage = Math.min(totalPages - 1, currentPage + 1);

    if (currentPage <= 3) {
        startPage = 2;
        endPage = 4;
    } else if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3;
        endPage = totalPages - 1;
    }

    pages.push(1);

    if (startPage > 2) {
        pages.push('...');
    }

    for (let page = startPage; page <= endPage; page++) {
        pages.push(page);
    }

    if (endPage < totalPages - 1) {
        pages.push('...');
    }

    pages.push(totalPages);

    return pages;
}

function Orders() {
    const [orders, setOrders] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);

    // Khôi phục trang hiện tại từ sessionStorage
    const [currentPage, setCurrentPage] = useState(() => {
        const savedPage = Number(
            sessionStorage.getItem(STORAGE_KEYS.currentPage)
        );

        return Number.isInteger(savedPage) && savedPage > 0
            ? savedPage
            : 1;
    });

    // Khôi phục số lượng hiển thị mỗi trang
    const [pageSize, setPageSize] = useState(() => {
        const savedPageSize = Number(
            sessionStorage.getItem(STORAGE_KEYS.pageSize)
        );

        return PAGE_SIZE_OPTIONS.includes(savedPageSize)
            ? savedPageSize
            : 5;
    });

    // Lưu trang hiện tại
    useEffect(() => {
        sessionStorage.setItem(
            STORAGE_KEYS.currentPage,
            String(currentPage)
        );
    }, [currentPage]);

    // Lưu số lượng hiển thị mỗi trang
    useEffect(() => {
        sessionStorage.setItem(
            STORAGE_KEYS.pageSize,
            String(pageSize)
        );
    }, [pageSize]);

    const loadOrders = async () => {
        try {
            setLoading(true);

            const data = await adminOrderService.getOrders();
            setOrders(Array.isArray(data) ? data : []);
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const filteredOrders = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return orders.filter((order) => {
            const matchesSearch =
                !keyword ||
                String(order.id).includes(keyword) ||
                order.order_number?.toLowerCase().includes(keyword) ||
                order.recipient_name?.toLowerCase().includes(keyword) ||
                order.recipient_phone?.toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === 'ALL' || order.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredOrders.length / pageSize)
    );

    const safeCurrentPage = Math.min(currentPage, totalPages);

    const paginatedOrders = useMemo(() => {
        const startIndex = (safeCurrentPage - 1) * pageSize;

        return filteredOrders.slice(
            startIndex,
            startIndex + pageSize
        );
    }, [filteredOrders, safeCurrentPage, pageSize]);

    const paginationItems = getPaginationItems(
        safeCurrentPage,
        totalPages
    );

    const startItem =
        filteredOrders.length === 0
            ? 0
            : (safeCurrentPage - 1) * pageSize + 1;

    const endItem = Math.min(
        safeCurrentPage * pageSize,
        filteredOrders.length
    );

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const handleSearchChange = (event) => {
        setSearch(event.target.value);
        setCurrentPage(1);
    };

    const handleStatusChange = (event) => {
        setStatusFilter(event.target.value);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (event) => {
        setPageSize(Number(event.target.value));
        setCurrentPage(1);
    };

    return (
        <div className="admin-orders-page">
            <div className="admin-page-heading orders-heading">
                <div>
                    <h1>Quản lý đơn hàng</h1>
                    <p>Theo dõi và quản lý các đơn hàng của khách hàng.</p>
                </div>

                <button
                    type="button"
                    className="orders-refresh-button"
                    onClick={loadOrders}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Làm mới
                </button>
            </div>

            <div className="orders-summary">
                <div className="orders-summary-card">
                    <span>Tổng đơn hàng</span>
                    <strong>{orders.length}</strong>
                </div>

                <div className="orders-summary-card">
                    <span>Chờ xác nhận</span>
                    <strong>
                        {orders.filter(
                            (item) => item.status === 'PENDING'
                        ).length}
                    </strong>
                </div>

                <div className="orders-summary-card">
                    <span>Đang xử lý</span>
                    <strong>
                        {orders.filter(
                            (item) => item.status === 'PROCESSING'
                        ).length}
                    </strong>
                </div>

                <div className="orders-summary-card">
                    <span>Đã giao hàng</span>
                    <strong>
                        {orders.filter(
                            (item) => item.status === 'DELIVERED'
                        ).length}
                    </strong>
                </div>
            </div>

            <div className="orders-toolbar">
                <div className="orders-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Tìm mã đơn, tên người nhận, số điện thoại..."
                        value={search}
                        onChange={handleSearchChange}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={handleStatusChange}
                    className="orders-status-filter"
                >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="PENDING">Chờ xác nhận</option>
                    <option value="CONFIRMED">Đã xác nhận</option>
                    <option value="PROCESSING">Đang xử lý</option>
                    <option value="SHIPPED">Đang giao hàng</option>
                    <option value="DELIVERED">Đã giao hàng</option>
                </select>
            </div>

            <div className="orders-table-card">
                {loading ? (
                    <div className="orders-state">
                        Đang tải đơn hàng...
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="orders-state">
                        Không tìm thấy đơn hàng phù hợp.
                    </div>
                ) : (
                    <div className="orders-table-wrapper">
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn hàng</th>
                                    <th>Người nhận</th>
                                    <th>Số điện thoại</th>
                                    <th>Ngày đặt</th>
                                    <th>Tổng tiền</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {paginatedOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <strong className="orders-number">
                                                {order.order_number}
                                            </strong>
                                        </td>

                                        <td>{order.recipient_name}</td>

                                        <td>{order.recipient_phone}</td>

                                        <td>{formatDate(order.created_at)}</td>

                                        <td className="orders-amount">
                                            {formatCurrency(order.total_amount)}
                                        </td>

                                        <td>
                                            <span
                                                className={`order-status-badge ${order.status?.toLowerCase()}`}
                                            >
                                                {statusLabels[order.status] || order.status}
                                            </span>
                                        </td>

                                        <td>
                                            <Link
                                                to={`/admin/orders/${order.id}`}
                                                className="orders-detail-link"
                                                title="Xem chi tiết"
                                            >
                                                <Eye size={17} />
                                                Chi tiết
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {!loading && filteredOrders.length > 0 && (
                <div className="orders-pagination">
                    <div className="orders-pagination-info">
                        <span>
                            Hiển thị <strong>{startItem}–{endItem}</strong> /{' '}
                            <strong>{filteredOrders.length}</strong> đơn hàng
                        </span>

                        <div className="orders-page-size">
                            <label htmlFor="orders-page-size">
                                Hiển thị
                            </label>

                            <select
                                id="orders-page-size"
                                value={pageSize}
                                onChange={handlePageSizeChange}
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={15}>15</option>
                            </select>

                            <span>/ trang</span>
                        </div>
                    </div>

                    <div className="orders-pagination-controls">
                        <button
                            type="button"
                            className="orders-page-button orders-page-arrow"
                            onClick={() => setCurrentPage(safeCurrentPage - 1)}
                            disabled={safeCurrentPage === 1}
                            aria-label="Trang trước"
                        >
                            <ChevronLeft size={17} />
                        </button>

                        {paginationItems.map((page, index) => (
                            page === '...' ? (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="orders-page-ellipsis"
                                >
                                    ...
                                </span>
                            ) : (
                                <button
                                    key={page}
                                    type="button"
                                    className={`orders-page-button ${
                                        safeCurrentPage === page ? 'active' : ''
                                    }`}
                                    onClick={() => setCurrentPage(page)}
                                >
                                    {page}
                                </button>
                            )
                        ))}

                        <button
                            type="button"
                            className="orders-page-button orders-page-arrow"
                            onClick={() => setCurrentPage(safeCurrentPage + 1)}
                            disabled={safeCurrentPage === totalPages}
                            aria-label="Trang sau"
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Orders;
