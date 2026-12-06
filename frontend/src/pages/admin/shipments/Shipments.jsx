
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Package,
    Search,
    RefreshCw,
    Plus,
    Eye,
    Truck,
    CheckCircle,
    Clock,
    X,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';

import {
    getShipments,
    createShipment
} from '../../../services/admin/adminShipmentService';
import adminOrderService from '../../../services/admin/adminOrderService';

import './Shipments.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

const statusLabels = {
    PENDING: 'Chờ xử lý',
    PREPARING: 'Đang chuẩn bị',
    SHIPPED: 'Đã gửi hàng',
    IN_TRANSIT: 'Đang vận chuyển',
    DELIVERED: 'Đã giao hàng',
    FAILED: 'Giao hàng thất bại',
    RETURNED: 'Đã hoàn hàng'
};

const getPageNumbers = (currentPage, totalPages) => {
    if (totalPages <= 5) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages = [1];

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

const Shipments = () => {
    const [shipments, setShipments] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const [formData, setFormData] = useState({
        order_id: '',
        shipping_provider: '',
        tracking_number: '',
        shipping_fee: '0',
        note: ''
    });

    const fetchShipments = async () => {
        try {
            setLoading(true);

            const data = await getShipments();
            setShipments(data);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách vận chuyển'
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async () => {
        try {
            const data = await adminOrderService.getOrders();
            setOrders(data);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách đơn hàng'
            );
        }
    };

    const handleOpenForm = async () => {
        await fetchOrders();
        setShowForm(true);
    };

    useEffect(() => {
        fetchShipments();
    }, []);

    // Tìm kiếm và lọc đơn vận chuyển
    const filteredShipments = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return shipments.filter((shipment) => {
            const matchesSearch =
                !keyword ||
                shipment.order?.order_number?.toLowerCase().includes(keyword) ||
                shipment.tracking_number?.toLowerCase().includes(keyword) ||
                shipment.shipping_provider?.toLowerCase().includes(keyword) ||
                shipment.order?.recipient_name?.toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === 'ALL' ||
                shipment.shipping_status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [shipments, search, statusFilter]);

    // Những đơn hàng đủ điều kiện tạo đơn vận chuyển
    const availableOrders = useMemo(() => {
        const shipmentOrderIds = shipments.map(
            shipment => shipment.order_id
        );

        return orders.filter(order =>
            order.status === 'PROCESSING' &&
            !shipmentOrderIds.includes(order.id)
        );
    }, [orders, shipments]);

    // Thống kê
    const stats = useMemo(() => ({
        total: shipments.length,
        pending: shipments.filter(
            item => item.shipping_status === 'PENDING'
        ).length,
        shipping: shipments.filter(item =>
            ['SHIPPED', 'IN_TRANSIT'].includes(item.shipping_status)
        ).length,
        delivered: shipments.filter(
            item => item.shipping_status === 'DELIVERED'
        ).length
    }), [shipments]);

    // Tổng số trang
    const totalPages = Math.max(
        1,
        Math.ceil(filteredShipments.length / pageSize)
    );

    // Điều chỉnh trang khi dữ liệu thay đổi
    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // Dữ liệu hiển thị ở trang hiện tại
    const paginatedShipments = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;

        return filteredShipments.slice(
            startIndex,
            startIndex + pageSize
        );
    }, [filteredShipments, currentPage, pageSize]);

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    const startItem = filteredShipments.length === 0
        ? 0
        : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(
        currentPage * pageSize,
        filteredShipments.length
    );

    // Thay đổi từ khóa tìm kiếm
    const handleSearchChange = (value) => {
        setSearch(value);
        setCurrentPage(1);
    };

    // Thay đổi trạng thái lọc
    const handleStatusChange = (value) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    // Thay đổi số lượng mỗi trang
    const handlePageSizeChange = (value) => {
        setPageSize(Number(value));
        setCurrentPage(1);
    };

    const handleCreateShipment = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);

            await createShipment({
                order_id: Number(formData.order_id),
                shipping_provider: formData.shipping_provider || null,
                tracking_number: formData.tracking_number || null,
                shipping_fee: Number(formData.shipping_fee),
                note: formData.note || null
            });

            toast.success('Tạo đơn vận chuyển thành công');

            setShowForm(false);

            setFormData({
                order_id: '',
                shipping_provider: '',
                tracking_number: '',
                shipping_fee: '0',
                note: ''
            });

            setCurrentPage(1);
            await fetchShipments();
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tạo đơn vận chuyển'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (value) => {
        return Number(value || 0).toLocaleString('vi-VN') + ' ₫';
    };

    const formatDate = (value) => {
        if (!value) return '—';

        return new Date(value).toLocaleDateString('vi-VN');
    };

    return (
        <div className="shipments-page">
            {/* HEADER */}
            <div className="shipments-header">
                <div>
                    <h1>Quản lý vận chuyển</h1>
                    <p>Quản lý và theo dõi các đơn vận chuyển</p>
                </div>

                <div className="shipments-header-actions">
                    <button
                        className="shipment-refresh-btn"
                        onClick={fetchShipments}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Làm mới
                    </button>

                    <button
                        className="shipment-create-btn"
                        onClick={handleOpenForm}
                    >
                        <Plus size={18} />
                        Tạo đơn vận chuyển
                    </button>
                </div>
            </div>

            {/* STATISTICS */}
            <div className="shipment-stats">
                <div className="shipment-stat-card">
                    <div className="shipment-stat-icon blue">
                        <Package size={21} />
                    </div>
                    <div>
                        <span>Tổng đơn vận chuyển</span>
                        <h3>{stats.total}</h3>
                    </div>
                </div>

                <div className="shipment-stat-card">
                    <div className="shipment-stat-icon orange">
                        <Clock size={21} />
                    </div>
                    <div>
                        <span>Chờ xử lý</span>
                        <h3>{stats.pending}</h3>
                    </div>
                </div>

                <div className="shipment-stat-card">
                    <div className="shipment-stat-icon purple">
                        <Truck size={21} />
                    </div>
                    <div>
                        <span>Đang vận chuyển</span>
                        <h3>{stats.shipping}</h3>
                    </div>
                </div>

                <div className="shipment-stat-card">
                    <div className="shipment-stat-icon green">
                        <CheckCircle size={21} />
                    </div>
                    <div>
                        <span>Đã giao hàng</span>
                        <h3>{stats.delivered}</h3>
                    </div>
                </div>
            </div>

            {/* CONTENT */}
            <div className="shipments-content">
                {/* TOOLBAR */}
                <div className="shipments-toolbar">
                    <div className="shipment-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Tìm mã đơn hàng, mã vận đơn, người nhận..."
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                        />
                    </div>

                    <select className="shipments-status-filter"
                        value={statusFilter}
                        onChange={(e) => handleStatusChange(e.target.value)}
                    >
                        <option value="ALL">Tất cả trạng thái</option>

                        {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* TABLE */}
                <div className="shipments-table-wrapper">
                    <table className="shipments-table">
                        <thead>
                            <tr>
                                <th>Đơn hàng</th>
                                <th>Người nhận</th>
                                <th>Đơn vị vận chuyển</th>
                                <th>Mã vận đơn</th>
                                <th>Phí vận chuyển</th>
                                <th>Trạng thái</th>
                                <th>Ngày tạo</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="shipment-empty">
                                        Đang tải danh sách vận chuyển...
                                    </td>
                                </tr>
                            ) : filteredShipments.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="shipment-empty">
                                        Không tìm thấy đơn vận chuyển
                                    </td>
                                </tr>
                            ) : (
                                paginatedShipments.map((shipment) => (
                                    <tr key={shipment.id}>
                                        <td className="shipment-order-number">
                                            {shipment.order?.order_number ||
                                                `${shipment.order_id}`}
                                        </td>

                                        <td>
                                            <div className="shipment-recipient">
                                                <strong>
                                                    {shipment.order?.recipient_name || '—'}
                                                </strong>
                                                <span>
                                                    {shipment.order?.recipient_phone || '—'}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            {shipment.shipping_provider || '—'}
                                        </td>

                                        <td>
                                            {shipment.tracking_number || '—'}
                                        </td>

                                        <td>
                                            {formatCurrency(shipment.shipping_fee)}
                                        </td>

                                        <td>
                                            <span
                                                className={`shipment-status ${shipment.shipping_status?.toLowerCase()}`}
                                            >
                                                {statusLabels[shipment.shipping_status] ||
                                                    shipment.shipping_status}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(shipment.created_at)}
                                        </td>

                                        <td>
                                            <Link
                                                to={`/admin/shipments/${shipment.id}`}
                                                className="shipment-view-btn"
                                            >
                                                <Eye size={16} />
                                                Chi tiết
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                <div className="shipments-pagination">
                    <div className="shipments-pagination-left">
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

                    <div className="shipments-pagination-right">
                        <span className="shipments-pagination-range">
                            {startItem}–{endItem} / {filteredShipments.length}
                        </span>

                        <div className="shipments-pagination-controls">
                            <button
                                type="button"
                                className="shipments-pagination-btn"
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={loading || currentPage === 1}
                                aria-label="Trang trước"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            {pageNumbers.map((page, index) => (
                                page === '...' ? (
                                    <span
                                        key={`ellipsis-${index}`}
                                        className="shipments-pagination-ellipsis"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        key={page}
                                        type="button"
                                        className={`shipments-pagination-number ${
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
                                className="shipments-pagination-btn"
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={loading || currentPage === totalPages}
                                aria-label="Trang sau"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* CREATE SHIPMENT MODAL */}
            {showForm && (
                <div className="shipment-modal-overlay">
                    <div className="shipment-modal">
                        <div className="shipment-modal-header">
                            <div>
                                <h2>Tạo đơn vận chuyển</h2>
                                <p>Nhập thông tin đơn hàng và vận chuyển</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateShipment}>
                            <div className="shipment-form-group">
                                <label>Mã đơn hàng *</label>

                                <select
                                    required
                                    value={formData.order_id}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        order_id: e.target.value
                                    })}
                                >
                                    <option value="">Chọn đơn hàng</option>

                                    {availableOrders.map(order => (
                                        <option key={order.id} value={order.id}>
                                            {order.order_number} - {order.recipient_name}
                                        </option>
                                    ))}
                                </select>

                                <small>
                                    Chỉ hiển thị đơn hàng có trạng thái PROCESSING và chưa có đơn vận chuyển.
                                </small>
                            </div>

                            <div className="shipment-form-group">
                                <label>Đơn vị vận chuyển</label>

                                <input
                                    type="text"
                                    value={formData.shipping_provider}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        shipping_provider: e.target.value
                                    })}
                                    placeholder="Ví dụ: GHN, GHTK, Viettel Post"
                                />
                            </div>

                            <div className="shipment-form-group">
                                <label>Mã vận đơn</label>

                                <input
                                    type="text"
                                    value={formData.tracking_number}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        tracking_number: e.target.value
                                    })}
                                    placeholder="Nhập mã vận đơn"
                                />
                            </div>

                            <div className="shipment-form-group">
                                <label>Phí vận chuyển</label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={formData.shipping_fee}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        shipping_fee: e.target.value
                                    })}
                                />
                            </div>

                            <div className="shipment-form-group">
                                <label>Ghi chú</label>

                                <textarea
                                    rows="3"
                                    value={formData.note}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        note: e.target.value
                                    })}
                                    placeholder="Nhập ghi chú (không bắt buộc)"
                                />
                            </div>

                            <div className="shipment-modal-actions">
                                <button
                                    type="button"
                                    className="shipment-cancel-btn"
                                    onClick={() => setShowForm(false)}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="shipment-create-btn"
                                    disabled={
                                        submitting ||
                                        availableOrders.length === 0
                                    }
                                >
                                    {submitting
                                        ? 'Đang tạo...'
                                        : 'Tạo đơn vận chuyển'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Shipments;
