
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    Eye,
    Trash2,
    Star,
    MessageSquare,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    X,
    AlertTriangle
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminReviewService from '../../../services/admin/adminReviewService';
import './Reviews.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

const formatDate = (value) => {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('vi-VN');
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

const Reviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [ratingFilter, setRatingFilter] = useState('ALL');

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedReview, setSelectedReview] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const data = await adminReviewService.getReviews();
            setReviews(data);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách đánh giá'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    // Filter reviews
    const filteredReviews = useMemo(() => {
        return reviews.filter((review) => {
            const keyword = searchTerm.trim().toLowerCase();

            const matchesSearch =
                !keyword ||
                String(review.id).includes(keyword) ||
                (review.user?.full_name || '').toLowerCase().includes(keyword) ||
                (review.user?.email || '').toLowerCase().includes(keyword) ||
                (review.product?.name || '').toLowerCase().includes(keyword) ||
                (review.order?.order_number || '').toLowerCase().includes(keyword) ||
                (review.comment || '').toLowerCase().includes(keyword);

            const matchesRating =
                ratingFilter === 'ALL' ||
                review.rating === Number(ratingFilter);

            return matchesSearch && matchesRating;
        });
    }, [reviews, searchTerm, ratingFilter]);

    // Statistics
    const fiveStarCount = reviews.filter(
        review => review.rating === 5
    ).length;

    const lowRatingCount = reviews.filter(
        review => review.rating <= 2
    ).length;

    // Pagination
    const totalItems = filteredReviews.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    const paginatedReviews = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;

        return filteredReviews.slice(
            startIndex,
            startIndex + pageSize
        );
    }, [filteredReviews, currentPage, pageSize]);

    const startItem = totalItems === 0
        ? 0
        : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(
        currentPage * pageSize,
        totalItems
    );

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // Filter handlers
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
        setCurrentPage(1);
    };

    const handleRatingChange = (event) => {
        setRatingFilter(event.target.value);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (event) => {
        setPageSize(Number(event.target.value));
        setCurrentPage(1);
    };

    // Open delete confirmation modal
    const openDeleteModal = (review) => {
        setSelectedReview(review);
        setShowDeleteModal(true);
    };

    // Close delete confirmation modal
    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setSelectedReview(null);
    };

    // Confirm delete review
    const handleDelete = async () => {
        if (!selectedReview) return;

        try {
            setDeleting(true);

            await adminReviewService.deleteReview(selectedReview.id);

            setReviews((prev) =>
                prev.filter((review) => review.id !== selectedReview.id)
            );

            toast.success('Xóa đánh giá thành công');

            setShowDeleteModal(false);
            setSelectedReview(null);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể xóa đánh giá'
            );
        } finally {
            setDeleting(false);
        }
    };

    // Render stars
    const renderStars = (rating) => (
        <div className="review-stars">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    size={15}
                    fill={star <= rating ? 'currentColor' : 'none'}
                    className={star <= rating ? 'filled' : ''}
                />
            ))}
            <span>{rating}/5</span>
        </div>
    );

    return (
        <div className="reviews-page">
            {/* Header */}
            <div className="reviews-header">
                <div>
                    <h1>Quản lý đánh giá</h1>
                    <p>Quản lý đánh giá của khách hàng</p>
                </div>

                <button
                    className="reviews-refresh-btn"
                    onClick={fetchReviews}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Làm mới
                </button>
            </div>

            {/* Statistics */}
            <div className="reviews-stats">
                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon">
                        <MessageSquare size={22} />
                    </div>
                    <div>
                        <span>Tổng đánh giá</span>
                        <h3>{reviews.length}</h3>
                    </div>
                </div>

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon">
                        <Star size={22} />
                    </div>
                    <div>
                        <span>Đánh giá 5 sao</span>
                        <h3>{fiveStarCount}</h3>
                    </div>
                </div>

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon">
                        <Star size={22} />
                    </div>
                    <div>
                        <span>Đánh giá 1–2 sao</span>
                        <h3>{lowRatingCount}</h3>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="reviews-content">
                {/* Toolbar */}
                <div className="reviews-toolbar">
                    <div className="reviews-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Tìm khách hàng, sản phẩm, đơn hàng hoặc bình luận..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                        />
                    </div>

                    <select
                        value={ratingFilter}
                        onChange={handleRatingChange}
                    >
                        <option value="ALL">Tất cả số sao</option>
                        {[5, 4, 3, 2, 1].map((rating) => (
                            <option key={rating} value={rating}>
                                {rating} sao
                            </option>
                        ))}
                    </select>
                </div>

                {/* Table */}
                <div className="reviews-table-container">
                    <table className="reviews-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Khách hàng</th>
                                <th>Sản phẩm</th>
                                <th>Đánh giá</th>
                                <th>Bình luận</th>
                                <th>Ngày tạo</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="reviews-empty">
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : filteredReviews.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="reviews-empty">
                                        Không tìm thấy đánh giá nào
                                    </td>
                                </tr>
                            ) : (
                                paginatedReviews.map((review) => (
                                    <tr key={review.id}>
                                        <td>{review.id}</td>

                                        <td>
                                            <div className="review-customer">
                                                <strong>
                                                    {review.user?.full_name || '—'}
                                                </strong>
                                                <span>
                                                    {review.user?.email || '—'}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="review-product">
                                                <strong>
                                                    {review.product?.name || '—'}
                                                </strong>
                                                <span>
                                                    {review.order?.order_number
                                                        ? `Đơn hàng: ${review.order.order_number}`
                                                        : 'Không có đơn hàng'}
                                                </span>
                                            </div>
                                        </td>

                                        <td>{renderStars(review.rating)}</td>

                                        <td className="review-comment">
                                            {review.comment || 'Không có bình luận'}
                                        </td>

                                        <td>{formatDate(review.created_at)}</td>

                                        <td>
                                            <div className="reviews-actions">
                                                <Link
                                                    to={`/admin/reviews/${review.id}`}
                                                    className="reviews-action-btn view"
                                                    title="Xem chi tiết"
                                                >
                                                    <Eye size={17} />
                                                </Link>

                                                <button
                                                    className="reviews-action-btn delete"
                                                    title="Xóa đánh giá"
                                                    onClick={() => openDeleteModal(review)}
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

                {/* Pagination */}
                {!loading && totalItems > 0 && (
                    <div className="reviews-pagination">
                        <div className="reviews-pagination-left">
                            <span>Hiển thị</span>

                            <select
                                value={pageSize}
                                onChange={handlePageSizeChange}
                            >
                                {PAGE_SIZE_OPTIONS.map(size => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>

                            <span>/ trang</span>
                        </div>

                        <div className="reviews-pagination-right">
                            <span className="reviews-pagination-range">
                                {startItem}–{endItem} / {totalItems}
                            </span>

                            <div className="reviews-pagination-controls">
                                <button
                                    className="reviews-pagination-btn"
                                    onClick={() => setCurrentPage(prev => prev - 1)}
                                    disabled={currentPage === 1}
                                    title="Trang trước"
                                >
                                    <ChevronLeft size={17} />
                                </button>

                                {pageNumbers.map((page, index) => (
                                    page === '...' ? (
                                        <span
                                            key={`ellipsis-${index}`}
                                            className="reviews-pagination-ellipsis"
                                        >
                                            ...
                                        </span>
                                    ) : (
                                        <button
                                            key={page}
                                            className={`reviews-pagination-btn ${
                                                currentPage === page ? 'active' : ''
                                            }`}
                                            onClick={() => setCurrentPage(page)}
                                        >
                                            {page}
                                        </button>
                                    )
                                ))}

                                <button
                                    className="reviews-pagination-btn"
                                    onClick={() => setCurrentPage(prev => prev + 1)}
                                    disabled={currentPage === totalPages}
                                    title="Trang sau"
                                >
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {!loading && totalItems === 0 && (
                    <div className="reviews-footer">
                        Hiển thị 0 / {reviews.length} đánh giá
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedReview && (
                <div
                    className="review-delete-overlay"
                    onClick={closeDeleteModal}
                >
                    <div
                        className="review-delete-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="review-delete-close"
                            onClick={closeDeleteModal}
                            disabled={deleting}
                            title="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="review-delete-icon">
                            <AlertTriangle size={27} />
                        </div>

                        <h2>Xác nhận xóa đánh giá</h2>

                        <p>
                            Bạn có chắc chắn muốn xóa đánh giá{' '}
                            <strong>#{selectedReview.id}</strong>
                            {selectedReview.user?.full_name && (
                                <>
                                    {' '}của khách hàng{' '}
                                    <strong>
                                        {selectedReview.user.full_name}
                                    </strong>
                                </>
                            )}
                            ?
                        </p>

                        <span className="review-delete-warning">
                            Hành động này không thể hoàn tác.
                        </span>

                        <div className="review-delete-actions">
                            <button
                                type="button"
                                className="review-delete-cancel"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className="review-delete-confirm"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                <Trash2 size={16} />
                                {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reviews;
