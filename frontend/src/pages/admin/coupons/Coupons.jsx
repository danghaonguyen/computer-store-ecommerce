
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    Plus,
    RefreshCw,
    TicketPercent,
    CheckCircle,
    XCircle,
    Clock,
    Eye,
    Power,
    ChevronLeft,
    ChevronRight,
    X,
    AlertTriangle,
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminCouponService from '../../../services/admin/adminCouponService';
import './Coupons.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

const getPageNumbers = (currentPage, totalPages) => {
    if (totalPages <= 5) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages = new Set([
        1,
        totalPages,
        currentPage - 1,
        currentPage,
        currentPage + 1,
    ]);

    const sortedPages = [...pages]
        .filter((page) => page >= 1 && page <= totalPages)
        .sort((a, b) => a - b);

    const result = [];

    sortedPages.forEach((page, index) => {
        if (index > 0 && page - sortedPages[index - 1] > 1) {
            result.push('...');
        }

        result.push(page);
    });

    return result;
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
};

const formatDate = (value) => {
    if (!value) return '—';

    return new Date(value).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const getCouponStatus = (coupon) => {
    const now = new Date();
    const startAt = new Date(coupon.start_at);
    const endAt = new Date(coupon.end_at);

    if (!coupon.is_active) {
        return 'inactive';
    }

    if (endAt < now) {
        return 'expired';
    }

    if (startAt > now) {
        return 'upcoming';
    }

    return 'active';
};

const STATUS_LABELS = {
    active: 'Đang hoạt động',
    inactive: 'Đã tắt',
    expired: 'Hết hạn',
    upcoming: 'Sắp diễn ra',
};

function Coupons() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [updatingId, setUpdatingId] = useState(null);

    // STATUS CONFIRMATION MODAL
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState(null);
    const [nextStatus, setNextStatus] = useState(null);
    const [updating, setUpdating] = useState(false);

    // PAGINATION
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const data = await adminCouponService.getCoupons();
            setCoupons(Array.isArray(data) ? data : []);
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Không thể tải danh sách coupon'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    // FILTER
    const filteredCoupons = useMemo(() => {
        return coupons.filter((coupon) => {
            const keyword = searchTerm.trim().toLowerCase();

            const matchesSearch =
                !keyword ||
                coupon.code?.toLowerCase().includes(keyword) ||
                coupon.description?.toLowerCase().includes(keyword);

            const status = getCouponStatus(coupon);
            const matchesStatus =
                statusFilter === 'all' || status === statusFilter;

            const matchesType =
                typeFilter === 'all' || coupon.discount_type === typeFilter;

            return matchesSearch && matchesStatus && matchesType;
        });
    }, [coupons, searchTerm, statusFilter, typeFilter]);

    // STATISTICS
    const statistics = useMemo(() => {
        return {
            total: coupons.length,
            active: coupons.filter(
                (coupon) => getCouponStatus(coupon) === 'active'
            ).length,
            inactive: coupons.filter(
                (coupon) => getCouponStatus(coupon) === 'inactive'
            ).length,
            expired: coupons.filter(
                (coupon) => getCouponStatus(coupon) === 'expired'
            ).length,
        };
    }, [coupons]);

    // PAGINATION
    const totalPages = Math.max(
        1,
        Math.ceil(filteredCoupons.length / pageSize)
    );

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedCoupons = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;

        return filteredCoupons.slice(startIndex, startIndex + pageSize);
    }, [filteredCoupons, currentPage, pageSize]);

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    const startItem =
        filteredCoupons.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(
        currentPage * pageSize,
        filteredCoupons.length
    );

    // OPEN STATUS MODAL
    const openStatusModal = (coupon) => {
        setSelectedCoupon(coupon);
        setNextStatus(!coupon.is_active);
        setShowStatusModal(true);
    };

    // CLOSE STATUS MODAL
    const closeStatusModal = () => {
        if (updating) return;

        setShowStatusModal(false);
        setSelectedCoupon(null);
        setNextStatus(null);
    };

    // UPDATE STATUS
    const handleToggleStatus = async () => {
        if (!selectedCoupon || nextStatus === null) return;

        try {
            setUpdating(true);
            setUpdatingId(selectedCoupon.id);

            const updatedCoupon = await adminCouponService.updateCouponStatus(
                selectedCoupon.id,
                nextStatus
            );

            setCoupons((currentCoupons) =>
                currentCoupons.map((item) =>
                    item.id === selectedCoupon.id ? updatedCoupon : item
                )
            );

            toast.success(
                nextStatus
                    ? 'Kích hoạt coupon thành công'
                    : 'Đã tắt coupon'
            );

            setShowStatusModal(false);
            setSelectedCoupon(null);
            setNextStatus(null);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật trạng thái coupon'
            );
        } finally {
            setUpdating(false);
            setUpdatingId(null);
        }
    };

    const renderDiscount = (coupon) => {
        if (coupon.discount_type === 'PERCENTAGE') {
            return `${Number(coupon.discount_value)}%`;
        }

        return formatCurrency(coupon.discount_value);
    };

    // FILTER HANDLERS
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
        setCurrentPage(1);
    };

    const handleStatusFilterChange = (event) => {
        setStatusFilter(event.target.value);
        setCurrentPage(1);
    };

    const handleTypeFilterChange = (event) => {
        setTypeFilter(event.target.value);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (event) => {
        setPageSize(Number(event.target.value));
        setCurrentPage(1);
    };

    return (
        <div className="coupons-page">
            {/* HEADER */}
            <div className="coupons-header">
                <div>
                    <h1>Quản lý mã giảm giá</h1>
                    <p>Quản lý các chương trình và mã ưu đãi của cửa hàng</p>
                </div>

                <div className="coupons-header-actions">
                    <button
                        className="coupons-refresh-btn"
                        onClick={fetchCoupons}
                        disabled={loading}
                        title="Làm mới danh sách"
                    >
                        <RefreshCw size={17} />
                        Làm mới
                    </button>

                    <Link
                        to="/admin/coupons/create"
                        className="coupons-create-btn"
                    >
                        <Plus size={18} />
                        Tạo coupon
                    </Link>
                </div>
            </div>

            {/* STATISTICS */}
            <div className="coupons-statistics">
                <div className="coupon-stat-card">
                    <div className="coupon-stat-icon total">
                        <TicketPercent size={22} />
                    </div>
                    <div>
                        <span>Tổng coupon</span>
                        <strong>{statistics.total}</strong>
                    </div>
                </div>

                <div className="coupon-stat-card">
                    <div className="coupon-stat-icon active">
                        <CheckCircle size={22} />
                    </div>
                    <div>
                        <span>Đang hoạt động</span>
                        <strong>{statistics.active}</strong>
                    </div>
                </div>

                <div className="coupon-stat-card">
                    <div className="coupon-stat-icon inactive">
                        <XCircle size={22} />
                    </div>
                    <div>
                        <span>Đã tắt</span>
                        <strong>{statistics.inactive}</strong>
                    </div>
                </div>

                <div className="coupon-stat-card">
                    <div className="coupon-stat-icon expired">
                        <Clock size={22} />
                    </div>
                    <div>
                        <span>Đã hết hạn</span>
                        <strong>{statistics.expired}</strong>
                    </div>
                </div>
            </div>

            {/* CONTENT */}
            <div className="coupons-content">
                <div className="coupons-toolbar">
                    <div className="coupons-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Tìm theo mã hoặc mô tả coupon..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                        />
                    </div>

                    <div className="coupons-filters">
                        <select
                            value={statusFilter}
                            onChange={handleStatusFilterChange}
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="active">Đang hoạt động</option>
                            <option value="inactive">Đã tắt</option>
                            <option value="upcoming">Sắp diễn ra</option>
                            <option value="expired">Hết hạn</option>
                        </select>

                        <select
                            value={typeFilter}
                            onChange={handleTypeFilterChange}
                        >
                            <option value="all">Tất cả loại giảm giá</option>
                            <option value="PERCENTAGE">Phần trăm</option>
                            <option value="FIXED">Số tiền cố định</option>
                        </select>
                    </div>
                </div>

                {/* TABLE */}
                <div className="coupons-table-wrapper">
                    <table className="coupons-table">
                        <thead>
                            <tr>
                                <th>Mã coupon</th>
                                <th>Loại giảm giá</th>
                                <th>Giá trị</th>
                                <th>Đơn tối thiểu</th>
                                <th>Lượt sử dụng</th>
                                <th>Thời gian</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="coupons-empty">
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : paginatedCoupons.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="coupons-empty">
                                        Không tìm thấy coupon phù hợp
                                    </td>
                                </tr>
                            ) : (
                                paginatedCoupons.map((coupon) => {
                                    const status = getCouponStatus(coupon);

                                    return (
                                        <tr key={coupon.id}>
                                            <td>
                                                <div className="coupon-code-cell">
                                                    <strong>{coupon.code}</strong>
                                                    <span>
                                                        {coupon.description || 'Không có mô tả'}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                {coupon.discount_type === 'PERCENTAGE'
                                                    ? 'Phần trăm'
                                                    : 'Số tiền cố định'}
                                            </td>

                                            <td className="coupon-discount-value">
                                                {renderDiscount(coupon)}
                                            </td>

                                            <td>
                                                {formatCurrency(coupon.minimum_order_amount)}
                                            </td>

                                            <td>
                                                {coupon.used_count}
                                                {' / '}
                                                {coupon.usage_limit ?? 'Không giới hạn'}
                                            </td>

                                            <td>
                                                <div className="coupon-date-cell">
                                                    <span>{formatDate(coupon.start_at)}</span>
                                                    <span>{formatDate(coupon.end_at)}</span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`coupon-status ${status}`}>
                                                    {STATUS_LABELS[status]}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="coupon-actions">
                                                    <Link
                                                        to={`/admin/coupons/${coupon.id}`}
                                                        className="coupon-action-btn view"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye size={17} />
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        className={`coupon-action-btn ${
                                                            coupon.is_active
                                                                ? 'deactivate'
                                                                : 'activate'
                                                        }`}
                                                        onClick={() =>
                                                            openStatusModal(coupon)
                                                        }
                                                        disabled={updatingId === coupon.id}
                                                        title={
                                                            coupon.is_active
                                                                ? 'Tắt coupon'
                                                                : 'Kích hoạt coupon'
                                                        }
                                                    >
                                                        <Power size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                <div className="coupons-table-footer">
                    <div className="coupons-page-size">
                        <span>Hiển thị</span>
                        <select
                            value={pageSize}
                            onChange={handlePageSizeChange}
                        >
                            {PAGE_SIZE_OPTIONS.map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>
                        <span>coupon/trang</span>
                    </div>

                    <div className="coupons-pagination-right">
                        <span className="coupons-pagination-info">
                            {startItem}–{endItem} / {filteredCoupons.length}
                        </span>

                        <div className="coupons-pagination">
                            <button
                                type="button"
                                className="coupons-page-btn coupons-page-arrow"
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.max(1, prev - 1)
                                    )
                                }
                                disabled={currentPage === 1}
                                title="Trang trước"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            {pageNumbers.map((page, index) =>
                                page === '...' ? (
                                    <span
                                        key={`ellipsis-${index}`}
                                        className="coupons-page-ellipsis"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        key={page}
                                        type="button"
                                        className={`coupons-page-btn ${
                                            currentPage === page ? 'active' : ''
                                        }`}
                                        onClick={() => setCurrentPage(page)}
                                    >
                                        {page}
                                    </button>
                                )
                            )}

                            <button
                                type="button"
                                className="coupons-page-btn coupons-page-arrow"
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.min(totalPages, prev + 1)
                                    )
                                }
                                disabled={currentPage === totalPages}
                                title="Trang sau"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* STATUS CONFIRMATION MODAL */}
            {showStatusModal && selectedCoupon && (
                <div
                    className="coupon-status-overlay"
                    onClick={closeStatusModal}
                >
                    <div
                        className="coupon-status-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="coupon-status-close"
                            onClick={closeStatusModal}
                            disabled={updating}
                            aria-label="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="coupon-status-modal-icon">
                            <AlertTriangle size={28} />
                        </div>

                        <h2>
                            {nextStatus
                                ? 'Xác nhận kích hoạt coupon'
                                : 'Xác nhận tắt coupon'}
                        </h2>

                        <p>
                            Bạn có chắc chắn muốn{' '}
                            <strong>
                                {nextStatus ? 'kích hoạt' : 'tắt'}
                            </strong>{' '}
                            coupon{' '}
                            <strong>{selectedCoupon.code}</strong> không?
                        </p>

                        <span className="coupon-status-modal-warning">
                            {nextStatus
                                ? 'Coupon sẽ được bật và có thể được sử dụng theo thời hạn, điều kiện áp dụng.'
                                : 'Coupon sẽ ngừng hoạt động và khách hàng không thể sử dụng mã này.'}
                        </span>

                        <div className="coupon-status-modal-actions">
                            <button
                                type="button"
                                className="coupon-status-cancel"
                                onClick={closeStatusModal}
                                disabled={updating}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className={`coupon-status-confirm ${
                                    nextStatus ? 'activate' : 'deactivate'
                                }`}
                                onClick={handleToggleStatus}
                                disabled={updating}
                            >
                                <Power size={16} />
                                {updating
                                    ? 'Đang cập nhật...'
                                    : nextStatus
                                        ? 'Kích hoạt'
                                        : 'Tắt coupon'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Coupons;
