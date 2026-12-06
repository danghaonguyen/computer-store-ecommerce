
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Tag,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    X,
    AlertTriangle,
    Power,
} from 'lucide-react';

import {
    getBrands,
    updateBrandStatus,
    deleteBrand,
} from '../../../services/admin/adminBrandService';

import './Brands.css';

function Brands() {
    const [brands, setBrands] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    // Delete modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Status modal
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedStatusBrand, setSelectedStatusBrand] = useState(null);
    const [nextStatus, setNextStatus] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    // Lấy danh sách thương hiệu
    const fetchBrands = async () => {
        try {
            setLoading(true);

            const data = await getBrands();
            setBrands(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Fetch brands error:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách thương hiệu'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBrands();
    }, []);

    // Tìm kiếm theo tên, slug hoặc ID
    const filteredBrands = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        if (!keyword) return brands;

        return brands.filter((brand) =>
            [
                brand.id,
                brand.name,
                brand.slug,
            ].some((value) =>
                String(value ?? '').toLowerCase().includes(keyword)
            )
        );
    }, [brands, searchTerm]);

    // Tính tổng số trang
    const totalPages = Math.max(
        1,
        Math.ceil(filteredBrands.length / pageSize)
    );

    const safeCurrentPage = Math.min(currentPage, totalPages);

    // Điều chỉnh trang khi dữ liệu thay đổi
    useEffect(() => {
        if (currentPage !== safeCurrentPage) {
            setCurrentPage(safeCurrentPage);
        }
    }, [currentPage, safeCurrentPage]);

    // Tính vị trí dữ liệu
    const startIndex = (safeCurrentPage - 1) * pageSize;

    const endIndex = Math.min(
        startIndex + pageSize,
        filteredBrands.length
    );

    // Lấy thương hiệu của trang hiện tại
    const paginatedBrands = useMemo(() => {
        return filteredBrands.slice(startIndex, endIndex);
    }, [filteredBrands, startIndex, endIndex]);

    // Tìm kiếm
    const handleSearch = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    // Thay đổi số lượng thương hiệu mỗi trang
    const handlePageSizeChange = (value) => {
        setPageSize(Number(value));
        setCurrentPage(1);
    };

    // Mở modal xác nhận thay đổi trạng thái
    const openStatusModal = (brand) => {
        if (updatingStatus) return;

        setSelectedStatusBrand(brand);
        setNextStatus(!brand.is_active);
        setShowStatusModal(true);
    };

    // Đóng modal trạng thái
    const closeStatusModal = () => {
        if (updatingStatus) return;

        setShowStatusModal(false);
        setSelectedStatusBrand(null);
        setNextStatus(null);
    };

    // Xác nhận thay đổi trạng thái
    const handleToggleStatus = async () => {
        if (!selectedStatusBrand || nextStatus === null) return;

        try {
            setUpdatingStatus(true);

            await updateBrandStatus(
                selectedStatusBrand.id,
                nextStatus
            );

            setBrands((prev) =>
                prev.map((item) =>
                    item.id === selectedStatusBrand.id
                        ? {
                            ...item,
                            is_active: nextStatus,
                        }
                        : item
                )
            );

            toast.success(
                nextStatus
                    ? 'Kích hoạt thương hiệu thành công'
                    : 'Ngừng hoạt động thương hiệu thành công'
            );

            setShowStatusModal(false);
            setSelectedStatusBrand(null);
            setNextStatus(null);
        } catch (error) {
            console.error('Update brand status error:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật trạng thái thương hiệu'
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Mở modal xác nhận xóa
    const openDeleteModal = (brand) => {
        if (deleting) return;

        setSelectedBrand(brand);
        setShowDeleteModal(true);
    };

    // Đóng modal xác nhận xóa
    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setSelectedBrand(null);
    };

    // Xác nhận xóa thương hiệu
    const handleDelete = async () => {
        if (!selectedBrand) return;

        try {
            setDeleting(true);

            await deleteBrand(selectedBrand.id);

            setBrands((prev) =>
                prev.filter((item) => item.id !== selectedBrand.id)
            );

            toast.success('Xóa thương hiệu thành công');

            setShowDeleteModal(false);
            setSelectedBrand(null);
        } catch (error) {
            console.error('Delete brand error:', error);

            if (error.response?.status === 409) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể xóa thương hiệu đang được sử dụng'
                );
                return;
            }

            toast.error(
                error.response?.data?.detail ||
                'Không thể xóa thương hiệu'
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="admin-brands">
            {/* HEADING */}
            <div className="brands-heading">
                <div>
                    <h2>Quản lý thương hiệu</h2>
                    <p>
                        Quản lý các thương hiệu sản phẩm trong hệ thống.
                    </p>
                </div>

                <Link
                    to="/admin/brands/new"
                    className="brand-add-btn"
                >
                    <Plus size={18} />
                    <span>Thêm thương hiệu</span>
                </Link>
            </div>

            {/* TOOLBAR */}
            <div className="brands-toolbar">
                <div className="brands-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Tìm theo tên, slug hoặc ID..."
                        value={searchTerm}
                        onChange={(e) => handleSearch(e.target.value)}
                    />
                </div>

                <button
                    type="button"
                    className="brands-refresh-btn"
                    onClick={fetchBrands}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Làm mới
                </button>
            </div>

            {/* TABLE */}
            <div className="brands-table-container">
                <table className="brands-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Thương hiệu</th>
                            <th>Slug</th>
                            <th>Mô tả</th>
                            <th>Trạng thái</th>
                            <th>Ngày tạo</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="brands-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : paginatedBrands.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="brands-empty">
                                    Không tìm thấy thương hiệu nào.
                                </td>
                            </tr>
                        ) : (
                            paginatedBrands.map((brand) => (
                                <tr key={brand.id}>
                                    <td>{brand.id}</td>

                                    <td>
                                        <div className="brand-name-cell">
                                            {brand.logo_url ? (
                                                <img
                                                    src={brand.logo_url}
                                                    alt={brand.name}
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <div className="brand-placeholder">
                                                    <Tag size={20} />
                                                </div>
                                            )}

                                            <strong>{brand.name}</strong>
                                        </div>
                                    </td>

                                    <td>{brand.slug}</td>

                                    <td className="brand-description">
                                        {brand.description || '—'}
                                    </td>

                                    {/* STATUS - CHỈ HIỂN THỊ */}
                                    <td>
                                        <span
                                            className={`brand-status ${
                                                brand.is_active
                                                    ? 'is-active'
                                                    : 'is-inactive'
                                            }`}
                                        >
                                            {brand.is_active
                                                ? 'Hoạt động'
                                                : 'Ngừng hoạt động'}
                                        </span>
                                    </td>

                                    <td>
                                        {brand.created_at
                                            ? new Date(
                                                brand.created_at
                                            ).toLocaleDateString('vi-VN')
                                            : '—'}
                                    </td>

                                    {/* ACTIONS */}
                                    <td>
                                        <div className="brand-actions">
                                            <Link
                                                to={`/admin/brands/${brand.id}/edit`}
                                                className="brand-edit-btn"
                                                title="Chỉnh sửa"
                                                aria-label="Chỉnh sửa"
                                            >
                                                <Pencil size={17} />
                                            </Link>

                                            <button
                                                type="button"
                                                className={`brand-toggle-btn ${
                                                    brand.is_active
                                                        ? 'is-active'
                                                        : 'is-inactive'
                                                }`}
                                                title={
                                                    brand.is_active
                                                        ? 'Ngừng hoạt động'
                                                        : 'Kích hoạt'
                                                }
                                                aria-label={
                                                    brand.is_active
                                                        ? 'Ngừng hoạt động'
                                                        : 'Kích hoạt'
                                                }
                                                onClick={() =>
                                                    openStatusModal(brand)
                                                }
                                                disabled={updatingStatus}
                                            >
                                                <Power size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                className="brand-delete-btn"
                                                title="Xóa"
                                                aria-label="Xóa"
                                                onClick={() =>
                                                    openDeleteModal(brand)
                                                }
                                                disabled={deleting}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* PAGINATION */}
            <div className="brands-pagination">
                <div className="brands-pagination-info">
                    <span>Hiển thị</span>

                    <select
                        value={pageSize}
                        onChange={(e) =>
                            handlePageSizeChange(e.target.value)
                        }
                        aria-label="Số thương hiệu mỗi trang"
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>

                    <span>thương hiệu/trang</span>
                </div>

                <div className="brands-pagination-controls">
                    <span className="brands-pagination-count">
                        {filteredBrands.length === 0
                            ? '0–0'
                            : `${startIndex + 1}–${endIndex}`}
                        {' / '}
                        {filteredBrands.length}
                    </span>

                    <button
                        type="button"
                        className="brands-page-button"
                        onClick={() =>
                            setCurrentPage((prev) => prev - 1)
                        }
                        disabled={safeCurrentPage === 1 || loading}
                        title="Trang trước"
                    >
                        <ChevronLeft size={17} />
                    </button>

                    <span className="brands-page-number">
                        {safeCurrentPage} / {totalPages}
                    </span>

                    <button
                        type="button"
                        className="brands-page-button"
                        onClick={() =>
                            setCurrentPage((prev) => prev + 1)
                        }
                        disabled={
                            safeCurrentPage === totalPages || loading
                        }
                        title="Trang sau"
                    >
                        <ChevronRight size={17} />
                    </button>
                </div>
            </div>

            {/* STATUS CONFIRMATION MODAL */}
            {showStatusModal && selectedStatusBrand && (
                <div
                    className="brand-delete-overlay"
                    onClick={closeStatusModal}
                >
                    <div
                        className="brand-delete-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="brand-delete-close"
                            onClick={closeStatusModal}
                            disabled={updatingStatus}
                            aria-label="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="brand-status-modal-icon">
                            <Power size={25} />
                        </div>

                        <h3>
                            {nextStatus
                                ? 'Xác nhận kích hoạt thương hiệu'
                                : 'Xác nhận ngừng hoạt động'}
                        </h3>

                        <p>
                            Bạn có chắc chắn muốn{' '}
                            <strong>
                                {nextStatus
                                    ? 'kích hoạt'
                                    : 'ngừng hoạt động'}
                            </strong>{' '}
                            thương hiệu{' '}
                            <strong>{selectedStatusBrand.name}</strong>?
                        </p>

                        <p className="brand-status-modal-warning">
                            {nextStatus
                                ? 'Thương hiệu sẽ được kích hoạt và có thể được sử dụng trong hệ thống.'
                                : 'Thương hiệu sẽ ngừng hoạt động và không thể được sử dụng cho các nghiệp vụ mới.'}
                        </p>

                        <div className="brand-delete-actions">
                            <button
                                type="button"
                                className="brand-delete-cancel"
                                onClick={closeStatusModal}
                                disabled={updatingStatus}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className={`brand-status-confirm ${
                                    nextStatus ? 'activate' : 'deactivate'
                                }`}
                                onClick={handleToggleStatus}
                                disabled={updatingStatus}
                            >
                                {updatingStatus
                                    ? 'Đang cập nhật...'
                                    : nextStatus
                                        ? 'Kích hoạt'
                                        : 'Ngừng hoạt động'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {showDeleteModal && selectedBrand && (
                <div
                    className="brand-delete-overlay"
                    onClick={closeDeleteModal}
                >
                    <div
                        className="brand-delete-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="brand-delete-close"
                            onClick={closeDeleteModal}
                            disabled={deleting}
                            aria-label="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="brand-delete-icon">
                            <AlertTriangle size={25} />
                        </div>

                        <h3>Xác nhận xóa thương hiệu</h3>

                        <p>
                            Bạn có chắc chắn muốn xóa thương hiệu{' '}
                            <strong>{selectedBrand.name}</strong>?
                        </p>

                        <p className="brand-delete-warning">
                            Hành động này không thể hoàn tác. Nếu thương hiệu
                            đang được sử dụng bởi sản phẩm, hệ thống sẽ không
                            cho phép xóa.
                        </p>

                        <div className="brand-delete-actions">
                            <button
                                type="button"
                                className="brand-delete-cancel"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className="brand-delete-confirm"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                <Trash2 size={16} />
                                {deleting ? 'Đang xóa...' : 'Xóa thương hiệu'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Brands;
