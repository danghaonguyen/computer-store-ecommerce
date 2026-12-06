
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Star,
    Trash2,
    User,
    Package,
    ShoppingCart,
    Calendar,
    MessageSquare,
    Image as ImageIcon,
    X
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminReviewService from '../../../services/admin/adminReviewService';
import './ReviewDetail.css';

const formatDate = (value) => {
    if (!value) return '—';

    return new Date(value).toLocaleString('vi-VN');
};

const formatCurrency = (value) => {
    if (value === null || value === undefined) return '—';

    return Number(value).toLocaleString('vi-VN') + ' ₫';
};

const ReviewDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useEffect(() => {
        const fetchReview = async () => {
            try {
                setLoading(true);

                const data = await adminReviewService.getReviewDetail(id);
                setReview(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải thông tin đánh giá'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchReview();
    }, [id]);

    const handleDelete = async () => {
        if (deleting) return;

        try {
            setDeleting(true);

            await adminReviewService.deleteReview(id);

            toast.success('Xóa đánh giá thành công');
            navigate('/admin/reviews');
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể xóa đánh giá'
            );
        } finally {
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    const renderStars = (rating) => (
        <div className="review-detail-stars">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    size={22}
                    fill={star <= rating ? 'currentColor' : 'none'}
                    className={star <= rating ? 'filled' : ''}
                />
            ))}
            <strong>{rating}/5</strong>
        </div>
    );

    if (loading) {
        return (
            <div className="review-detail-loading">
                Đang tải thông tin đánh giá...
            </div>
        );
    }

    if (!review) {
        return (
            <div className="review-detail-page">
                <div className="review-detail-header">
                    <div>
                        <h1>Review Details</h1>
                        <p>Chi tiết đánh giá của khách hàng</p>
                    </div>

                    <div className="review-detail-actions">
                        <Link
                            to="/admin/reviews"
                            className="review-detail-back"
                        >
                            <ArrowLeft size={18} />
                            Quay lại danh sách
                        </Link>
                    </div>
                </div>

                <div className="review-detail-empty">
                    Không tìm thấy đánh giá.
                </div>
            </div>
        );
    }

    return (
        <div className="review-detail-page">

            {/* HEADER */}
            <div className="review-detail-header">
                <div>
                    <h1>Chi tiết đánh giá - {review.id}</h1>
                    <p>Chi tiết đánh giá của khách hàng</p>
                </div>

                <div className="review-detail-actions">
                    <Link
                        to="/admin/reviews"
                        className="review-detail-back"
                    >
                        <ArrowLeft size={18} />
                        Quay lại danh sách
                    </Link>

                    <button
                        type="button"
                        className="review-detail-delete"
                        onClick={() => setShowDeleteModal(true)}
                        disabled={deleting}
                    >
                        <Trash2 size={17} />
                        Xóa đánh giá
                    </button>
                </div>
            </div>

            {/* CONTENT */}
            <div className="review-detail-grid">

                {/* LEFT COLUMN */}
                <div className="review-detail-main">

                    {/* REVIEW CONTENT */}
                    <section className="review-detail-card">
                        <div className="review-detail-card-title">
                            <MessageSquare size={19} />
                            <h3>Nội dung đánh giá</h3>
                        </div>

                        <div className="review-detail-rating">
                            <span>Đánh giá của khách hàng</span>
                            {renderStars(review.rating)}
                        </div>

                        <div className="review-detail-comment">
                            {review.comment || 'Khách hàng không để lại bình luận.'}
                        </div>
                    </section>

                    {/* REVIEW IMAGES */}
                    <section className="review-detail-card">
                        <div className="review-detail-card-title">
                            <ImageIcon size={19} />
                            <h3>Hình ảnh đính kèm</h3>
                        </div>

                        {review.images?.length > 0 ? (
                            <div className="review-detail-images">
                                {review.images.map((image) => (
                                    <a
                                        key={image.id}
                                        href={image.image_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <img
                                            src={image.image_url}
                                            alt={`Review image ${image.id}`}
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                            }}
                                        />
                                    </a>
                                ))}
                            </div>
                        ) : (
                            <p className="review-detail-no-images">
                                Không có hình ảnh đính kèm.
                            </p>
                        )}
                    </section>

                    {/* ORDER INFORMATION */}
                    <section className="review-detail-card">
                        <div className="review-detail-card-title">
                            <ShoppingCart size={19} />
                            <h3>Thông tin đơn hàng</h3>
                        </div>

                        {review.order ? (
                            <>
                                <div className="review-detail-info">
                                    <span>Mã đơn hàng</span>
                                    <strong>{review.order.order_number}</strong>
                                </div>

                                <div className="review-detail-info">
                                    <span>Trạng thái</span>
                                    <strong>{review.order.status}</strong>
                                </div>

                                <div className="review-detail-info">
                                    <span>Tổng tiền</span>
                                    <strong>
                                        {formatCurrency(review.order.total_amount)}
                                    </strong>
                                </div>
                            </>
                        ) : (
                            <p className="review-detail-no-images">
                                Không có thông tin đơn hàng.
                            </p>
                        )}
                    </section>
                </div>

                {/* RIGHT COLUMN */}
                <div className="review-detail-sidebar">

                    {/* CUSTOMER INFORMATION */}
                    <section className="review-detail-card">
                        <div className="review-detail-card-title">
                            <User size={19} />
                            <h3>Thông tin khách hàng</h3>
                        </div>

                        <div className="review-detail-info">
                            <span>Họ và tên</span>
                            <strong>{review.user?.full_name || '—'}</strong>
                        </div>

                        <div className="review-detail-info">
                            <span>Username</span>
                            <strong>{review.user?.username || '—'}</strong>
                        </div>

                        <div className="review-detail-info">
                            <span>Email</span>
                            <strong>{review.user?.email || '—'}</strong>
                        </div>

                        <div className="review-detail-info">
                            <span>Số điện thoại</span>
                            <strong>{review.user?.phone || 'Chưa cập nhật'}</strong>
                        </div>
                    </section>

                    {/* PRODUCT INFORMATION */}
                    <section className="review-detail-card">
                        <div className="review-detail-card-title">
                            <Package size={19} />
                            <h3>Thông tin sản phẩm</h3>
                        </div>

                        <div className="review-detail-info">
                            <span>Tên sản phẩm</span>
                            <strong>{review.product?.name || '—'}</strong>
                        </div>

                        <div className="review-detail-info">
                            <span>Slug</span>
                            <strong>{review.product?.slug || '—'}</strong>
                        </div>

                        <div className="review-detail-info">
                            <span>Giá sản phẩm</span>
                            <strong>
                                {formatCurrency(review.product?.base_price)}
                            </strong>
                        </div>
                    </section>

                    {/* REVIEW TIME */}
                    <section className="review-detail-card">
                        <div className="review-detail-card-title">
                            <Calendar size={19} />
                            <h3>Thời gian</h3>
                        </div>

                        <div className="review-detail-info">
                            <span>Ngày tạo</span>
                            <strong>{formatDate(review.created_at)}</strong>
                        </div>

                        <div className="review-detail-info">
                            <span>Cập nhật lần cuối</span>
                            <strong>{formatDate(review.updated_at)}</strong>
                        </div>
                    </section>
                </div>
            </div>

            {/* DELETE CONFIRMATION MODAL */}
            {showDeleteModal && (
                <div
                    className="review-delete-overlay"
                    onClick={() => {
                        if (!deleting) {
                            setShowDeleteModal(false);
                        }
                    }}
                >
                    <div
                        className="review-delete-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="review-delete-close"
                            onClick={() => setShowDeleteModal(false)}
                            disabled={deleting}
                            aria-label="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="review-delete-icon">
                            <Trash2 size={25} />
                        </div>

                        <h3>Xác nhận xóa đánh giá</h3>

                        <p>
                            Bạn có chắc chắn muốn xóa đánh giá này không?
                            Hành động này không thể hoàn tác.
                        </p>

                        <div className="review-delete-modal-actions">
                            <button
                                type="button"
                                className="review-delete-cancel"
                                onClick={() => setShowDeleteModal(false)}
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
                                {deleting ? 'Đang xóa...' : 'Xóa đánh giá'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReviewDetail;
