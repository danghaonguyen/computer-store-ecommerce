
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    Search,
    Eye,
    Warehouse,
    MapPin,
    Phone,
    Power,
    Trash2,
    ChevronLeft,
    ChevronRight,
    X,
    AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';

import adminWarehouseService from '../../../services/admin/adminWarehouseService';
import './Warehouses.css';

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

function Warehouses() {
    const [warehouses, setWarehouses] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    // DELETE MODAL
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedWarehouse, setSelectedWarehouse] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // PAGINATION
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    // FETCH WAREHOUSES
    const fetchWarehouses = async () => {
        try {
            setLoading(true);

            const data = await adminWarehouseService.getWarehouses();

            setWarehouses(data);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách kho hàng'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWarehouses();
    }, []);

    // SEARCH
    const filteredWarehouses = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return warehouses;

        return warehouses.filter((item) =>
            [
                item.id,
                item.name,
                item.address,
                item.phone,
            ].some((value) =>
                String(value ?? '').toLowerCase().includes(keyword)
            )
        );
    }, [warehouses, search]);

    // STATISTICS
    const activeWarehouses = warehouses.filter(
        (item) => item.is_active
    ).length;

    const inactiveWarehouses = warehouses.length - activeWarehouses;

    // PAGINATION
    const totalPages = Math.max(
        1,
        Math.ceil(filteredWarehouses.length / pageSize)
    );

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedWarehouses = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;

        return filteredWarehouses.slice(
            startIndex,
            startIndex + pageSize
        );
    }, [filteredWarehouses, currentPage, pageSize]);

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    const startItem = filteredWarehouses.length === 0
        ? 0
        : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(
        currentPage * pageSize,
        filteredWarehouses.length
    );

    // SEARCH HANDLER
    const handleSearchChange = (value) => {
        setSearch(value);
        setCurrentPage(1);
    };

    // PAGE SIZE HANDLER
    const handlePageSizeChange = (value) => {
        setPageSize(Number(value));
        setCurrentPage(1);
    };

    // UPDATE STATUS
    const handleToggleStatus = async (warehouse) => {
        try {
            setProcessingId(warehouse.id);

            const updatedWarehouse =
                await adminWarehouseService.updateWarehouseStatus(
                    warehouse.id,
                    { is_active: !warehouse.is_active }
                );

            setWarehouses((previous) =>
                previous.map((item) =>
                    item.id === warehouse.id ? updatedWarehouse : item
                )
            );

            toast.success('Cập nhật trạng thái kho hàng thành công');
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật trạng thái kho hàng'
            );
        } finally {
            setProcessingId(null);
        }
    };

    // DELETE MODAL HANDLERS
    const openDeleteModal = (warehouse) => {
        setSelectedWarehouse(warehouse);
        setShowDeleteModal(true);
    };

    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setSelectedWarehouse(null);
    };

    // DELETE WAREHOUSE
    const handleDelete = async () => {
        if (!selectedWarehouse) return;

        try {
            setDeleting(true);
            setProcessingId(selectedWarehouse.id);

            await adminWarehouseService.deleteWarehouse(
                selectedWarehouse.id
            );

            setWarehouses((previous) =>
                previous.filter(
                    (item) => item.id !== selectedWarehouse.id
                )
            );

            toast.success('Xóa kho hàng thành công');

            setShowDeleteModal(false);
            setSelectedWarehouse(null);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể xóa kho hàng'
            );
        } finally {
            setDeleting(false);
            setProcessingId(null);
        }
    };

    return (
        <div className="warehouse-page">
            {/* HEADER */}
            <div className="warehouse-page-header">
                <div>
                    <h1>Quản lý kho hàng</h1>
                    <p>
                        Quản lý thông tin và trạng thái hoạt động của các kho hàng.
                    </p>
                </div>

                <Link
                    to="/admin/warehouses/new"
                    className="warehouse-primary-btn"
                >
                    <Plus size={18} />
                    Thêm kho hàng
                </Link>
            </div>

            {/* STATISTICS */}
            <div className="warehouse-stats">
                <div className="warehouse-stat-card">
                    <div className="warehouse-stat-icon">
                        <Warehouse size={21} />
                    </div>

                    <div>
                        <span>Tổng số kho</span>
                        <strong>{warehouses.length}</strong>
                    </div>
                </div>

                <div className="warehouse-stat-card">
                    <div className="warehouse-stat-icon active">
                        <Power size={21} />
                    </div>

                    <div>
                        <span>Kho đang hoạt động</span>
                        <strong>{activeWarehouses}</strong>
                    </div>
                </div>

                <div className="warehouse-stat-card">
                    <div className="warehouse-stat-icon inactive">
                        <Warehouse size={21} />
                    </div>

                    <div>
                        <span>Kho ngừng hoạt động</span>
                        <strong>{inactiveWarehouses}</strong>
                    </div>
                </div>
            </div>

            {/* TABLE */}
            <div className="warehouse-content">
                <div className="warehouse-toolbar">
                    <div className="warehouse-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Tìm kiếm theo tên kho, địa chỉ hoặc số điện thoại..."
                            value={search}
                            onChange={(event) =>
                                handleSearchChange(event.target.value)
                            }
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="warehouse-message">
                        Đang tải danh sách kho hàng...
                    </div>
                ) : filteredWarehouses.length === 0 ? (
                    <div className="warehouse-message">
                        Không tìm thấy kho hàng nào.
                    </div>
                ) : (
                    <div className="warehouse-table-wrapper">
                        <table className="warehouse-table">
                            <thead>
                                <tr>
                                    <th>Mã kho</th>
                                    <th>Tên kho hàng</th>
                                    <th>Địa chỉ</th>
                                    <th>Số điện thoại</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày tạo</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {paginatedWarehouses.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.id}</td>

                                        <td className="warehouse-name">
                                            {item.name}
                                        </td>

                                        <td>
                                            <div className="warehouse-address">
                                                <MapPin size={15} />
                                                <span>{item.address}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="warehouse-phone">
                                                <Phone size={14} />
                                                {item.phone || '—'}
                                            </div>
                                        </td>

                                        <td>
                                            <span
                                                className={`warehouse-status ${
                                                    item.is_active
                                                        ? 'active'
                                                        : 'inactive'
                                                }`}
                                            >
                                                {item.is_active
                                                    ? 'Đang hoạt động'
                                                    : 'Ngừng hoạt động'}
                                            </span>
                                        </td>

                                        <td>
                                            {new Date(
                                                item.created_at
                                            ).toLocaleDateString('vi-VN')}
                                        </td>

                                        <td>
                                            <div className="warehouse-actions">
                                                <Link
                                                    to={`/admin/warehouses/${item.id}`}
                                                    className="warehouse-action-btn view"
                                                    title="Xem chi tiết"
                                                >
                                                    <Eye size={17} />
                                                </Link>

                                                <button
                                                    type="button"
                                                    className={`warehouse-action-btn status ${
                                                        item.is_active
                                                            ? 'deactivate'
                                                            : 'activate'
                                                    }`}
                                                    title={
                                                        item.is_active
                                                            ? 'Ngừng hoạt động kho'
                                                            : 'Kích hoạt kho'
                                                    }
                                                    disabled={processingId === item.id}
                                                    onClick={() =>
                                                        handleToggleStatus(item)
                                                    }
                                                >
                                                    <Power size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="warehouse-action-btn delete"
                                                    title="Xóa kho hàng"
                                                    disabled={processingId === item.id}
                                                    onClick={() =>
                                                        openDeleteModal(item)
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* PAGINATION */}
                <div className="warehouse-pagination">
                    <div className="warehouse-pagination-left">
                        <span>Hiển thị</span>

                        <select
                            value={pageSize}
                            onChange={(e) =>
                                handlePageSizeChange(e.target.value)
                            }
                            disabled={loading}
                        >
                            {PAGE_SIZE_OPTIONS.map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>

                        <span>mỗi trang</span>
                    </div>

                    <div className="warehouse-pagination-right">
                        <span className="warehouse-pagination-range">
                            {startItem}–{endItem} / {filteredWarehouses.length}
                        </span>

                        <div className="warehouse-pagination-controls">
                            <button
                                type="button"
                                className="warehouse-pagination-btn"
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.max(1, prev - 1)
                                    )
                                }
                                disabled={loading || currentPage === 1}
                                aria-label="Trang trước"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            {pageNumbers.map((page, index) =>
                                page === '...' ? (
                                    <span
                                        key={`ellipsis-${index}`}
                                        className="warehouse-pagination-ellipsis"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        key={page}
                                        type="button"
                                        className={`warehouse-pagination-number ${
                                            currentPage === page ? 'active' : ''
                                        }`}
                                        onClick={() => setCurrentPage(page)}
                                        disabled={loading}
                                    >
                                        {page}
                                    </button>
                                )
                            )}

                            <button
                                type="button"
                                className="warehouse-pagination-btn"
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.min(totalPages, prev + 1)
                                    )
                                }
                                disabled={
                                    loading || currentPage === totalPages
                                }
                                aria-label="Trang sau"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* DELETE CONFIRMATION MODAL */}
            {showDeleteModal && selectedWarehouse && (
                <div
                    className="warehouse-delete-overlay"
                    onClick={closeDeleteModal}
                >
                    <div
                        className="warehouse-delete-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="warehouse-delete-close"
                            onClick={closeDeleteModal}
                            disabled={deleting}
                            aria-label="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="warehouse-delete-icon">
                            <AlertTriangle size={28} />
                        </div>

                        <h2>Xác nhận xóa kho hàng</h2>

                        <p>
                            Bạn có chắc chắn muốn xóa kho hàng{' '}
                            <strong>{selectedWarehouse.name}</strong> không?
                        </p>

                        <span className="warehouse-delete-warning">
                            Hành động này không thể hoàn tác.
                        </span>

                        <div className="warehouse-delete-actions">
                            <button
                                type="button"
                                className="warehouse-delete-cancel"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className="warehouse-delete-confirm"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                <Trash2 size={16} />
                                {deleting ? 'Đang xóa...' : 'Xóa kho hàng'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Warehouses;
