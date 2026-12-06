
import { useEffect, useMemo, useState } from 'react';
import {
    Bell,
    Search,
    RefreshCw,
    Plus,
    Trash2,
    CheckCircle,
    Mail,
    MailOpen,
    X,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';

import {
    getNotifications,
    createNotification,
    deleteNotification
} from '../../../services/admin/adminNotificationService';

import './Notifications.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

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

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);

    const [creating, setCreating] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [formData, setFormData] = useState({
        user_id: '',
        title: '',
        message: '',
        notification_type: ''
    });

    const fetchNotifications = async () => {
        try {
            setLoading(true);

            const data = await getNotifications();
            setNotifications(data);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách thông báo'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const filteredNotifications = useMemo(() => {
        return notifications.filter((notification) => {
            const keyword = searchTerm.trim().toLowerCase();

            const matchesSearch =
                notification.title?.toLowerCase().includes(keyword) ||
                notification.message?.toLowerCase().includes(keyword) ||
                notification.notification_type?.toLowerCase().includes(keyword) ||
                String(notification.user_id).includes(keyword);

            const matchesStatus =
                filterStatus === 'ALL' ||
                (filterStatus === 'READ' && notification.is_read) ||
                (filterStatus === 'UNREAD' && !notification.is_read);

            return matchesSearch && matchesStatus;
        });
    }, [notifications, searchTerm, filterStatus]);

    const totalNotifications = notifications.length;

    const readNotifications = notifications.filter(
        (notification) => notification.is_read
    ).length;

    const unreadNotifications = notifications.filter(
        (notification) => !notification.is_read
    ).length;

    const totalItems = filteredNotifications.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    const paginatedNotifications = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;

        return filteredNotifications.slice(
            startIndex,
            startIndex + pageSize
        );
    }, [filteredNotifications, currentPage, pageSize]);

    const startItem = totalItems === 0
        ? 0
        : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(currentPage * pageSize, totalItems);

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            user_id: '',
            title: '',
            message: '',
            notification_type: ''
        });
    };

    const closeCreateModal = () => {
        if (creating) return;

        setShowModal(false);
        resetForm();
    };

    const handleCreate = async (event) => {
        event.preventDefault();

        if (creating) return;

        try {
            setCreating(true);

            const notificationData = {
                user_id: Number(formData.user_id),
                title: formData.title.trim(),
                message: formData.message.trim(),
                notification_type: formData.notification_type.trim()
            };

            await createNotification(notificationData);

            toast.success('Tạo thông báo thành công');

            setShowModal(false);
            resetForm();
            setCurrentPage(1);

            await fetchNotifications();
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tạo thông báo'
            );
        } finally {
            setCreating(false);
        }
    };

    const openDeleteModal = (notification) => {
        setSelectedNotification(notification);
        setShowDeleteModal(true);
    };

    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setSelectedNotification(null);
    };

    const handleDelete = async () => {
        if (!selectedNotification || deleting) return;

        try {
            setDeleting(true);

            await deleteNotification(selectedNotification.id);

            toast.success('Xóa thông báo thành công');

            setNotifications((prev) =>
                prev.filter(
                    (notification) =>
                        notification.id !== selectedNotification.id
                )
            );

            setShowDeleteModal(false);
            setSelectedNotification(null);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể xóa thông báo'
            );
        } finally {
            setDeleting(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return '—';

        return new Date(date).toLocaleString('vi-VN');
    };

    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
        setCurrentPage(1);
    };

    const handleFilterChange = (event) => {
        setFilterStatus(event.target.value);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (event) => {
        setPageSize(Number(event.target.value));
        setCurrentPage(1);
    };

    return (
        <div className="notifications-page">

            {/* HEADER */}
            <div className="notifications-header">
                <div>
                    <h1>Quản lý thông báo</h1>
                    <p>Quản lý và gửi thông báo đến người dùng</p>
                </div>

                <button
                    type="button"
                    className="notification-create-btn"
                    onClick={() => setShowModal(true)}
                >
                    <Plus size={18} />
                    Tạo thông báo
                </button>
            </div>

            {/* STATISTICS */}
            <div className="notification-stats">
                <div className="notification-stat-card">
                    <div className="notification-stat-icon total">
                        <Bell size={22} />
                    </div>
                    <div>
                        <p>Tổng thông báo</p>
                        <h3>{totalNotifications}</h3>
                    </div>
                </div>

                <div className="notification-stat-card">
                    <div className="notification-stat-icon read">
                        <MailOpen size={22} />
                    </div>
                    <div>
                        <p>Đã đọc</p>
                        <h3>{readNotifications}</h3>
                    </div>
                </div>

                <div className="notification-stat-card">
                    <div className="notification-stat-icon unread">
                        <Mail size={22} />
                    </div>
                    <div>
                        <p>Chưa đọc</p>
                        <h3>{unreadNotifications}</h3>
                    </div>
                </div>
            </div>

            {/* TOOLBAR */}
            <div className="notification-toolbar">
                <div className="notification-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Tìm theo tiêu đề, nội dung, loại hoặc User ID..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                    />
                </div>

                <select
                    className="notification-status-filter"
                    value={filterStatus}
                    onChange={handleFilterChange}
                >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="READ">Đã đọc</option>
                    <option value="UNREAD">Chưa đọc</option>
                </select>

                <button
                    type="button"
                    className="notification-refresh-btn"
                    onClick={fetchNotifications}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? 'notification-spinning' : ''}
                    />
                    Làm mới
                </button>
            </div>

            {/* TABLE */}
            <div className="notification-table-container">
                <table className="notification-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Người dùng</th>
                            <th>Tiêu đề</th>
                            <th>Nội dung</th>
                            <th>Loại thông báo</th>
                            <th>Trạng thái</th>
                            <th>Ngày tạo</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="8" className="notification-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : paginatedNotifications.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="notification-empty">
                                    Không tìm thấy thông báo
                                </td>
                            </tr>
                        ) : (
                            paginatedNotifications.map((notification) => (
                                <tr key={notification.id}>
                                    <td>#{notification.id}</td>

                                    <td>#{notification.user_id}</td>

                                    <td className="notification-title-cell">
                                        {notification.title}
                                    </td>

                                    <td className="notification-message">
                                        {notification.message}
                                    </td>

                                    <td>
                                        <span className="notification-type">
                                            {notification.notification_type}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            className={`notification-status ${
                                                notification.is_read
                                                    ? 'read'
                                                    : 'unread'
                                            }`}
                                        >
                                            {notification.is_read
                                                ? 'Đã đọc'
                                                : 'Chưa đọc'}
                                        </span>
                                    </td>

                                    <td>
                                        {formatDate(notification.created_at)}
                                    </td>

                                    <td>
                                        <button
                                            type="button"
                                            className="notification-delete-btn"
                                            onClick={() =>
                                                openDeleteModal(notification)
                                            }
                                            title="Xóa thông báo"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {/* PAGINATION */}
                {!loading && totalItems > 0 && (
                    <div className="notification-pagination">
                        <div className="notification-pagination-left">
                            <span>Hiển thị</span>

                            <select
                                value={pageSize}
                                onChange={handlePageSizeChange}
                                aria-label="Số thông báo mỗi trang"
                            >
                                {PAGE_SIZE_OPTIONS.map((size) => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>

                            <span>/ trang</span>
                        </div>

                        <div className="notification-pagination-right">
                            <span className="notification-pagination-info">
                                {startItem}-{endItem} / {totalItems}
                            </span>

                            <div className="notification-pagination-controls">
                                <button
                                    type="button"
                                    className="notification-page-btn"
                                    onClick={() =>
                                        setCurrentPage((prev) => Math.max(1, prev - 1))
                                    }
                                    disabled={currentPage === 1}
                                    aria-label="Trang trước"
                                >
                                    <ChevronLeft size={17} />
                                </button>

                                {pageNumbers.map((page, index) => (
                                    page === '...' ? (
                                        <span
                                            key={`ellipsis-${index}`}
                                            className="notification-page-ellipsis"
                                        >
                                            ...
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            key={page}
                                            className={`notification-page-btn ${
                                                currentPage === page ? 'active' : ''
                                            }`}
                                            onClick={() => setCurrentPage(page)}
                                        >
                                            {page}
                                        </button>
                                    )
                                ))}

                                <button
                                    type="button"
                                    className="notification-page-btn"
                                    onClick={() =>
                                        setCurrentPage((prev) =>
                                            Math.min(totalPages, prev + 1)
                                        )
                                    }
                                    disabled={currentPage === totalPages}
                                    aria-label="Trang tiếp theo"
                                >
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* CREATE NOTIFICATION MODAL */}
            {showModal && (
                <div
                    className="notification-modal-overlay"
                    onClick={closeCreateModal}
                >
                    <div
                        className="notification-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="notification-modal-header">
                            <div>
                                <h2>Tạo thông báo</h2>
                                <p>Nhập thông tin thông báo mới</p>
                            </div>

                            <button
                                type="button"
                                onClick={closeCreateModal}
                                disabled={creating}
                                aria-label="Đóng"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreate}>
                            <div className="notification-form-group">
                                <label>User ID</label>
                                <input
                                    type="number"
                                    name="user_id"
                                    min="1"
                                    value={formData.user_id}
                                    onChange={handleInputChange}
                                    placeholder="Nhập ID người dùng"
                                    required
                                />
                            </div>

                            <div className="notification-form-group">
                                <label>Tiêu đề</label>
                                <input
                                    type="text"
                                    name="title"
                                    maxLength="255"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="Nhập tiêu đề thông báo"
                                    required
                                />
                            </div>

                            <div className="notification-form-group">
                                <label>Nội dung</label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleInputChange}
                                    placeholder="Nhập nội dung thông báo"
                                    required
                                />
                            </div>

                            <div className="notification-form-group">
                                <label>Loại thông báo</label>
                                <input
                                    type="text"
                                    name="notification_type"
                                    maxLength="50"
                                    value={formData.notification_type}
                                    onChange={handleInputChange}
                                    placeholder="Ví dụ: ORDER, PAYMENT..."
                                    required
                                />
                            </div>

                            <div className="notification-modal-actions">
                                <button
                                    type="button"
                                    className="notification-cancel-btn"
                                    onClick={closeCreateModal}
                                    disabled={creating}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="notification-submit-btn"
                                    disabled={creating}
                                >
                                    <CheckCircle size={17} />
                                    {creating ? 'Đang tạo...' : 'Tạo thông báo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {showDeleteModal && selectedNotification && (
                <div
                    className="notification-delete-overlay"
                    onClick={closeDeleteModal}
                >
                    <div
                        className="notification-delete-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="notification-delete-close"
                            onClick={closeDeleteModal}
                            disabled={deleting}
                            aria-label="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="notification-delete-icon">
                            <Trash2 size={25} />
                        </div>

                        <h3>Xác nhận xóa thông báo</h3>

                        <p>
                            Bạn có chắc chắn muốn xóa thông báo
                            <strong>
                                {' '}"{selectedNotification.title}"
                            </strong>
                            ? Hành động này không thể hoàn tác.
                        </p>

                        <div className="notification-delete-actions">
                            <button
                                type="button"
                                className="notification-delete-cancel"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className="notification-delete-confirm"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                <Trash2 size={16} />
                                {deleting ? 'Đang xóa...' : 'Xóa thông báo'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notifications;
