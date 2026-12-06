
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    FolderTree,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    X,
    AlertTriangle,
    Power,
} from 'lucide-react';

import {
    getCategories,
    updateCategoryStatus,
    deleteCategory,
} from '../../../services/admin/adminCategoryService';

import './Categories.css';

function Categories() {
    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    // Status modal
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedStatusCategory, setSelectedStatusCategory] = useState(null);
    const [nextStatus, setNextStatus] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    // Delete modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Lấy danh sách danh mục
    const fetchCategories = async () => {
        try {
            setLoading(true);

            const data = await getCategories();
            setCategories(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Fetch categories error:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách danh mục'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Tìm kiếm theo tên, slug hoặc ID
    const filteredCategories = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        if (!keyword) return categories;

        return categories.filter((category) =>
            [
                category.id,
                category.name,
                category.slug,
            ].some((value) =>
                String(value ?? '').toLowerCase().includes(keyword)
            )
        );
    }, [categories, searchTerm]);

    // Tính tổng số trang
    const totalPages = Math.max(
        1,
        Math.ceil(filteredCategories.length / pageSize)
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
        filteredCategories.length
    );

    // Lấy danh mục của trang hiện tại
    const paginatedCategories = useMemo(() => {
        return filteredCategories.slice(startIndex, endIndex);
    }, [filteredCategories, startIndex, endIndex]);

    // Reset về trang đầu khi tìm kiếm
    const handleSearch = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    // Thay đổi số lượng danh mục mỗi trang
    const handlePageSizeChange = (value) => {
        setPageSize(Number(value));
        setCurrentPage(1);
    };

    // Mở modal xác nhận thay đổi trạng thái
    const openStatusModal = (category) => {
        if (updatingStatus || deleting) return;

        setSelectedStatusCategory(category);
        setNextStatus(!category.is_active);
        setShowStatusModal(true);
    };

    // Đóng modal trạng thái
    const closeStatusModal = () => {
        if (updatingStatus) return;

        setShowStatusModal(false);
        setSelectedStatusCategory(null);
        setNextStatus(null);
    };

    // Xác nhận thay đổi trạng thái
    const handleToggleStatus = async () => {
        if (!selectedStatusCategory || nextStatus === null) return;

        try {
            setUpdatingStatus(true);

            await updateCategoryStatus(
                selectedStatusCategory.id,
                nextStatus
            );

            setCategories((prev) =>
                prev.map((item) =>
                    item.id === selectedStatusCategory.id
                        ? {
                            ...item,
                            is_active: nextStatus,
                        }
                        : item
                )
            );

            toast.success(
                nextStatus
                    ? 'Kích hoạt danh mục thành công'
                    : 'Ngừng hoạt động danh mục thành công'
            );

            setShowStatusModal(false);
            setSelectedStatusCategory(null);
            setNextStatus(null);
        } catch (error) {
            console.error('Update category status error:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật trạng thái danh mục'
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Mở modal xác nhận xóa
    const openDeleteModal = (category) => {
        if (deleting || updatingStatus) return;

        setSelectedCategory(category);
        setShowDeleteModal(true);
    };

    // Đóng modal xác nhận xóa
    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setSelectedCategory(null);
    };

    // Xóa danh mục
    const handleDelete = async () => {
        if (!selectedCategory) return;

        try {
            setDeleting(true);

            await deleteCategory(selectedCategory.id);

            setCategories((prev) =>
                prev.filter((item) => item.id !== selectedCategory.id)
            );

            toast.success('Xóa danh mục thành công');

            setShowDeleteModal(false);
            setSelectedCategory(null);
        } catch (error) {
            console.error('Delete category error:', error);

            if (error.response?.status === 409) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể xóa danh mục đang được sử dụng'
                );
            } else {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể xóa danh mục'
                );
            }
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="admin-categories">
            {/* HEADING */}
            <div className="categories-heading">
                <div>
                    <h2>Quản lý danh mục</h2>
                    <p>
                        Quản lý các danh mục sản phẩm trong hệ thống.
                    </p>
                </div>

                <Link
                    to="/admin/categories/new"
                    className="category-add-btn"
                >
                    <Plus size={18} />
                    <span>Thêm danh mục</span>
                </Link>
            </div>

            {/* TOOLBAR */}
            <div className="categories-toolbar">
                <div className="categories-search">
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
                    className="categories-refresh-btn"
                    onClick={fetchCategories}
                    disabled={loading || updatingStatus || deleting}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? 'categories-refresh-loading' : ''}
                    />
                    Làm mới
                </button>
            </div>

            {/* TABLE */}
            <div className="categories-table-container">
                <table className="categories-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Danh mục</th>
                            <th>Slug</th>
                            <th>Danh mục cha</th>
                            <th>Trạng thái</th>
                            <th>Ngày tạo</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="categories-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : paginatedCategories.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="categories-empty">
                                    Không tìm thấy danh mục nào.
                                </td>
                            </tr>
                        ) : (
                            paginatedCategories.map((category) => {
                                const parentCategory = categories.find(
                                    (item) =>
                                        item.id === category.parent_id
                                );

                                return (
                                    <tr key={category.id}>
                                        <td>{category.id}</td>

                                        <td>
                                            <div className="category-name-cell">
                                                {category.image_url ? (
                                                    <img
                                                        src={category.image_url}
                                                        alt={category.name}
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="category-placeholder">
                                                        <FolderTree size={20} />
                                                    </div>
                                                )}

                                                <strong>{category.name}</strong>
                                            </div>
                                        </td>

                                        <td>{category.slug}</td>

                                        <td>
                                            {parentCategory?.name ||
                                                'Danh mục gốc'}
                                        </td>

                                        {/* STATUS - CHỈ HIỂN THỊ */}
                                        <td>
                                            <span
                                                className={`category-status ${
                                                    category.is_active
                                                        ? 'is-active'
                                                        : 'is-inactive'
                                                }`}
                                            >
                                                {category.is_active
                                                    ? 'Hoạt động'
                                                    : 'Ngừng hoạt động'}
                                            </span>
                                        </td>

                                        <td>
                                            {category.created_at
                                                ? new Date(
                                                    category.created_at
                                                ).toLocaleDateString('vi-VN')
                                                : '—'}
                                        </td>

                                        {/* ACTIONS */}
                                        <td>
                                            <div className="category-actions">
                                                <Link
                                                    to={`/admin/categories/${category.id}/edit`}
                                                    className="category-edit-btn"
                                                    title="Chỉnh sửa"
                                                    aria-label="Chỉnh sửa"
                                                >
                                                    <Pencil size={17} />
                                                </Link>

                                                <button
                                                    type="button"
                                                    className={`category-toggle-btn ${
                                                        category.is_active
                                                            ? 'is-active'
                                                            : 'is-inactive'
                                                    }`}
                                                    title={
                                                        category.is_active
                                                            ? 'Ngừng hoạt động'
                                                            : 'Kích hoạt'
                                                    }
                                                    aria-label={
                                                        category.is_active
                                                            ? 'Ngừng hoạt động danh mục'
                                                            : 'Kích hoạt danh mục'
                                                    }
                                                    disabled={
                                                        updatingStatus || deleting
                                                    }
                                                    onClick={() =>
                                                        openStatusModal(category)
                                                    }
                                                >
                                                    <Power size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="category-delete-btn"
                                                    title="Xóa"
                                                    aria-label="Xóa"
                                                    onClick={() =>
                                                        openDeleteModal(category)
                                                    }
                                                    disabled={
                                                        updatingStatus || deleting
                                                    }
                                                >
                                                    <Trash2 size={17} />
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
            <div className="categories-pagination">
                <div className="categories-pagination-info">
                    <span>Hiển thị</span>

                    <select
                        value={pageSize}
                        onChange={(e) =>
                            handlePageSizeChange(e.target.value)
                        }
                        aria-label="Số danh mục mỗi trang"
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>

                    <span>danh mục/trang</span>
                </div>

                <div className="categories-pagination-controls">
                    <span className="categories-pagination-count">
                        {filteredCategories.length === 0
                            ? '0–0'
                            : `${startIndex + 1}–${endIndex}`}
                        {' / '}
                        {filteredCategories.length}
                    </span>

                    <button
                        type="button"
                        className="categories-page-button"
                        onClick={() =>
                            setCurrentPage((prev) => prev - 1)
                        }
                        disabled={safeCurrentPage === 1 || loading}
                        title="Trang trước"
                    >
                        <ChevronLeft size={17} />
                    </button>

                    <span className="categories-page-number">
                        {safeCurrentPage} / {totalPages}
                    </span>

                    <button
                        type="button"
                        className="categories-page-button"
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
            {showStatusModal && selectedStatusCategory && (
                <div
                    className="category-delete-overlay"
                    onClick={closeStatusModal}
                >
                    <div
                        className="category-delete-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="category-delete-close"
                            onClick={closeStatusModal}
                            disabled={updatingStatus}
                            aria-label="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="category-status-modal-icon">
                            <Power size={25} />
                        </div>

                        <h3>
                            {nextStatus
                                ? 'Xác nhận kích hoạt danh mục'
                                : 'Xác nhận ngừng hoạt động'}
                        </h3>

                        <p>
                            Bạn có chắc chắn muốn{' '}
                            <strong>
                                {nextStatus
                                    ? 'kích hoạt'
                                    : 'ngừng hoạt động'}
                            </strong>{' '}
                            danh mục{' '}
                            <strong>{selectedStatusCategory.name}</strong>?
                        </p>

                        <p className="category-status-modal-warning">
                            {nextStatus
                                ? 'Danh mục sẽ được kích hoạt và có thể được sử dụng trong hệ thống.'
                                : 'Danh mục sẽ ngừng hoạt động và không thể được sử dụng cho các nghiệp vụ mới.'}
                        </p>

                        <div className="category-delete-actions">
                            <button
                                type="button"
                                className="category-delete-cancel"
                                onClick={closeStatusModal}
                                disabled={updatingStatus}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className={`category-status-confirm ${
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
            {showDeleteModal && selectedCategory && (
                <div
                    className="category-delete-overlay"
                    onClick={closeDeleteModal}
                >
                    <div
                        className="category-delete-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="category-delete-close"
                            onClick={closeDeleteModal}
                            disabled={deleting}
                            aria-label="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="category-delete-icon">
                            <AlertTriangle size={25} />
                        </div>

                        <h3>Xác nhận xóa danh mục</h3>

                        <p>
                            Bạn có chắc chắn muốn xóa danh mục{' '}
                            <strong>{selectedCategory.name}</strong>?
                        </p>

                        <p className="category-delete-warning">
                            Hành động này không thể hoàn tác. Nếu danh mục
                            đang được sử dụng bởi sản phẩm hoặc danh mục con,
                            hệ thống sẽ không cho phép xóa.
                        </p>

                        <div className="category-delete-actions">
                            <button
                                type="button"
                                className="category-delete-cancel"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className="category-delete-confirm"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                <Trash2 size={16} />
                                {deleting ? 'Đang xóa...' : 'Xóa danh mục'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Categories;
