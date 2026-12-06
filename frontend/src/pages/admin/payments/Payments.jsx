
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    CreditCard,
    Search,
    RefreshCw,
    Eye,
    CheckCircle,
    Clock,
    XCircle,
    AlertCircle,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminPaymentService from '../../../services/admin/adminPaymentService';
import './Payments.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(Number(amount || 0));
};

const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleString('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short'
    });
};

const getStatusInfo = (status) => {
    const statuses = {
        SUCCESS: {
            label: 'Thành công',
            className: 'success',
            icon: CheckCircle
        },
        PENDING: {
            label: 'Đang chờ',
            className: 'pending',
            icon: Clock
        },
        FAILED: {
            label: 'Thất bại',
            className: 'failed',
            icon: XCircle
        },
        CANCELLED: {
            label: 'Đã hủy',
            className: 'cancelled',
            icon: AlertCircle
        },
        REFUNDED: {
            label: 'Đã hoàn tiền',
            className: 'refunded',
            icon: RefreshCw
        }
    };

    return statuses[status] || {
        label: status || 'Không xác định',
        className: 'unknown',
        icon: AlertCircle
    };
};

// Tạo danh sách số trang
const getPageNumbers = (currentPage, totalPages) => {
    const pages = [];

    if (totalPages <= 5) {
        return Array.from(
            { length: totalPages },
            (_, index) => index + 1
        );
    }

    pages.push(1);

    if (currentPage > 3) {
        pages.push('...');
    }

    const startPage = Math.max(2, currentPage - 1);
    const endPage = Math.min(totalPages - 1, currentPage + 1);

    for (let page = startPage; page <= endPage; page++) {
        pages.push(page);
    }

    if (currentPage < totalPages - 2) {
        pages.push('...');
    }

    pages.push(totalPages);

    return pages;
};

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    // Lấy danh sách thanh toán
    const fetchPayments = async () => {
        try {
            setLoading(true);

            const data = await adminPaymentService.getPayments(
                statusFilter || null
            );

            setPayments(data);
        } catch (error) {
            console.error('Fetch payments error:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách thanh toán'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
    }, [statusFilter]);

    // Tìm kiếm thanh toán
    const filteredPayments = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        if (!keyword) return payments;

        return payments.filter((payment) => {
            const customer = payment.order?.user;

            const searchableFields = [
                payment.id,
                payment.order_id,
                payment.order?.order_number,
                payment.payment_method,
                customer?.full_name,
                customer?.username,
                customer?.email
            ];

            return searchableFields.some((field) =>
                String(field || '').toLowerCase().includes(keyword)
            );
        });
    }, [payments, searchTerm]);

    // Thống kê thanh toán
    const stats = useMemo(() => ({
        total: payments.length,
        success: payments.filter(
            payment => payment.payment_status === 'SUCCESS'
        ).length,
        pending: payments.filter(
            payment => payment.payment_status === 'PENDING'
        ).length,
        failed: payments.filter(
            payment => payment.payment_status === 'FAILED'
        ).length
    }), [payments]);

    // Tính toán phân trang
    const totalPages = Math.max(
        1,
        Math.ceil(filteredPayments.length / pageSize)
    );

    // Điều chỉnh trang nếu dữ liệu sau lọc không còn đủ trang
    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // Dữ liệu của trang hiện tại
    const paginatedPayments = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;

        return filteredPayments.slice(
            startIndex,
            startIndex + pageSize
        );
    }, [filteredPayments, currentPage, pageSize]);

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    const startItem = filteredPayments.length === 0
        ? 0
        : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(
        currentPage * pageSize,
        filteredPayments.length
    );

    // Xử lý tìm kiếm
    const handleSearchChange = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    // Xử lý lọc trạng thái
    const handleStatusChange = (value) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    // Thay đổi số lượng bản ghi mỗi trang
    const handlePageSizeChange = (value) => {
        setPageSize(Number(value));
        setCurrentPage(1);
    };

    // Chuyển trang
    const handlePreviousPage = () => {
        setCurrentPage(prev => Math.max(1, prev - 1));
    };

    const handleNextPage = () => {
        setCurrentPage(prev => Math.min(totalPages, prev + 1));
    };

    return (
        <div className="payments-page">
            {/* HEADER */}
            <div className="payments-header">
                <div>
                    <h1>Quản lý thanh toán</h1>
                    <p>Theo dõi các giao dịch thanh toán của đơn hàng</p>
                </div>

                <button
                    className="payments-refresh-btn"
                    onClick={fetchPayments}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Làm mới
                </button>
            </div>

            {/* STATISTICS */}
            <div className="payments-stats">
                <div className="payment-stat-card">
                    <div className="payment-stat-icon total">
                        <CreditCard size={22} />
                    </div>
                    <div>
                        <span>Tổng thanh toán</span>
                        <strong>{stats.total}</strong>
                    </div>
                </div>

                <div className="payment-stat-card">
                    <div className="payment-stat-icon success">
                        <CheckCircle size={22} />
                    </div>
                    <div>
                        <span>Thành công</span>
                        <strong>{stats.success}</strong>
                    </div>
                </div>

                <div className="payment-stat-card">
                    <div className="payment-stat-icon pending">
                        <Clock size={22} />
                    </div>
                    <div>
                        <span>Đang chờ</span>
                        <strong>{stats.pending}</strong>
                    </div>
                </div>

                <div className="payment-stat-card">
                    <div className="payment-stat-icon failed">
                        <XCircle size={22} />
                    </div>
                    <div>
                        <span>Thất bại</span>
                        <strong>{stats.failed}</strong>
                    </div>
                </div>
            </div>

            {/* TOOLBAR */}
            <div className="payments-toolbar">
                <div className="payments-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Tìm mã thanh toán, đơn hàng, khách hàng, email..."
                        value={searchTerm}
                        onChange={(e) => handleSearchChange(e.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => handleStatusChange(e.target.value)}
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="PENDING">Đang chờ</option>
                    <option value="SUCCESS">Thành công</option>
                    <option value="FAILED">Thất bại</option>
                    <option value="CANCELLED">Đã hủy</option>
                    <option value="REFUNDED">Đã hoàn tiền</option>
                </select>
            </div>

            {/* TABLE */}
            <div className="payments-table-container">
                <table className="payments-table">
                    <thead>
                        <tr>
                            <th>Mã thanh toán</th>
                            <th>Mã đơn hàng</th>
                            <th>Khách hàng</th>
                            <th>Phương thức</th>
                            <th>Số tiền</th>
                            <th>Trạng thái</th>
                            <th>Ngày thanh toán</th>
                            <th>Ngày tạo</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="9" className="payments-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredPayments.length === 0 ? (
                            <tr>
                                <td colSpan="9" className="payments-empty">
                                    Không tìm thấy thanh toán nào
                                </td>
                            </tr>
                        ) : (
                            paginatedPayments.map((payment) => {
                                const status = getStatusInfo(
                                    payment.payment_status
                                );

                                const StatusIcon = status.icon;
                                const customer = payment.order?.user;

                                return (
                                    <tr key={payment.id}>
                                        <td>
                                            <strong>{payment.id}</strong>
                                        </td>

                                        <td>
                                            <strong>
                                                {payment.order?.order_number
                                                    ? `${payment.order.order_number}`
                                                    : `${payment.order_id}`}
                                            </strong>
                                        </td>

                                        <td>
                                            <div className="payment-customer">
                                                <strong>
                                                    {customer?.full_name ||
                                                        customer?.username ||
                                                        'Không có thông tin'}
                                                </strong>

                                                <small>
                                                    {customer?.email || '—'}
                                                </small>
                                            </div>
                                        </td>

                                        <td>
                                            {payment.payment_method}
                                        </td>

                                        <td className="payment-amount">
                                            {formatCurrency(payment.amount)}
                                        </td>

                                        <td>
                                            <span className={`payment-status ${status.className}`}>
                                                <StatusIcon size={14} />
                                                {status.label}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(payment.paid_at)}
                                        </td>

                                        <td>
                                            {formatDate(payment.created_at)}
                                        </td>

                                        <td>
                                            <Link
                                                to={`/admin/payments/${payment.id}`}
                                                className="payment-view-btn"
                                                title="Xem chi tiết"
                                            >
                                                <Eye size={17} />
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* PAGINATION */}
            <div className="payments-pagination">
                <div className="payments-pagination-left">
                    <span>Hiển thị</span>

                    <select
                        value={pageSize}
                        onChange={(e) => handlePageSizeChange(e.target.value)}
                        disabled={loading}
                    >
                        {PAGE_SIZE_OPTIONS.map(size => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>

                    <span>mỗi trang</span>
                </div>

                <div className="payments-pagination-right">
                    <span className="payments-pagination-range">
                        {startItem}–{endItem} / {filteredPayments.length}
                    </span>

                    <div className="payments-pagination-controls">
                        <button
                            type="button"
                            className="payments-pagination-btn"
                            onClick={handlePreviousPage}
                            disabled={loading || currentPage === 1}
                            aria-label="Trang trước"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        {pageNumbers.map((page, index) => (
                            page === '...' ? (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="payments-pagination-ellipsis"
                                >
                                    ...
                                </span>
                            ) : (
                                <button
                                    key={page}
                                    type="button"
                                    className={`payments-pagination-number ${
                                        currentPage === page ? 'active' : ''
                                    }`}
                                    onClick={() => setCurrentPage(page)}
                                    disabled={loading}
                                >
                                    {page}
                                </button>
                            )
                        ))}

                        <button
                            type="button"
                            className="payments-pagination-btn"
                            onClick={handleNextPage}
                            disabled={loading || currentPage === totalPages}
                            aria-label="Trang sau"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payments;
