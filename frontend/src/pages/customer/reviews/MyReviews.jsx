
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Star, Pencil, Trash2, X, Save } from 'lucide-react';

import {
    getMyReviews,
    updateReview,
    deleteReview
} from '../../../services/customer/reviewService';

import './MyReviews.css';

const MyReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingReview, setEditingReview] = useState(null);
    const [editRating, setEditRating] = useState(5);
    const [editComment, setEditComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchMyReviews = async () => {
        try {
            setIsLoading(true);
            const data = await getMyReviews();
            setReviews(data);
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Không thể tải danh sách đánh giá.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMyReviews();
    }, []);

    const handleEdit = (review) => {
        setEditingReview(review);
        setEditRating(review.rating);
        setEditComment(review.comment || '');
    };

    const handleCancelEdit = () => {
        setEditingReview(null);
        setEditRating(5);
        setEditComment('');
    };

    const handleUpdateReview = async () => {
        if (!editingReview) return;

        try {
            setIsSubmitting(true);

            const updatedReview = await updateReview(editingReview.id, {
                rating: editRating,
                comment: editComment.trim() || null
            });

            setReviews((prev) =>
                prev.map((review) =>
                    review.id === editingReview.id
                        ? { ...review, ...updatedReview }
                        : review
                )
            );

            handleCancelEdit();
            toast.success('Cập nhật đánh giá thành công!');
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Không thể cập nhật đánh giá.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa đánh giá này không?')) {
            return;
        }

        try {
            await deleteReview(reviewId);

            setReviews((prev) =>
                prev.filter((review) => review.id !== reviewId)
            );

            if (editingReview?.id === reviewId) {
                handleCancelEdit();
            }

            toast.success('Xóa đánh giá thành công!');
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Không thể xóa đánh giá.'
            );
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('vi-VN');
    };

    if (isLoading) {
        return (
            <div className="my-reviews-loading">
                Đang tải danh sách đánh giá...
            </div>
        );
    }

    return (
        <div className="my-reviews-page">
            <div className="my-reviews-container">
                <div className="my-reviews-header">
                    <div>
                        <span className="my-reviews-subtitle">
                            PHẢN HỒI KHÁCH HÀNG
                        </span>

                        <h2>Đánh giá của tôi</h2>

                        <p>
                            Quản lý và theo dõi các đánh giá sản phẩm của bạn.
                        </p>
                    </div>

                    <div className="my-reviews-count">
                        <Star size={18} />
                        <span>{reviews.length} đánh giá</span>
                    </div>
                </div>

                {reviews.length === 0 ? (
                    <div className="my-reviews-empty">
                        <div className="my-reviews-empty-icon">
                            <Star size={34} />
                        </div>

                        <h3>Bạn chưa viết đánh giá nào</h3>

                        <p>
                            Những đánh giá sản phẩm của bạn sẽ xuất hiện
                            tại đây sau khi bạn chia sẻ trải nghiệm mua sắm.
                        </p>
                    </div>
                ) : (
                    <div className="my-reviews-list">
                        {reviews.map((review) => (
                            <div className="my-review-card" key={review.id}>
                                <div className="my-review-product">
                                    <div className="my-review-product-info">
                                        <h3>
                                            {review.product?.name}
                                        </h3>

                                        <span className="my-review-date">
                                            Đánh giá ngày {formatDate(review.created_at)}
                                        </span>
                                    </div>

                                    <div className="my-review-actions">
                                        <button
                                            type="button"
                                            className="my-review-edit-button"
                                            onClick={() => handleEdit(review)}
                                            title="Chỉnh sửa đánh giá"
                                            aria-label="Chỉnh sửa đánh giá"
                                        >
                                            <Pencil size={16} />
                                            <span>Chỉnh sửa</span>
                                        </button>

                                        <button
                                            type="button"
                                            className="my-review-delete-button"
                                            onClick={() => handleDeleteReview(review.id)}
                                            title="Xóa đánh giá"
                                            aria-label="Xóa đánh giá"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                {editingReview?.id === review.id ? (
                                    <div className="my-review-edit">
                                        <label className="my-review-edit-label">
                                            Đánh giá của bạn
                                        </label>

                                        <div className="my-review-rating">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    type="button"
                                                    key={star}
                                                    onClick={() => setEditRating(star)}
                                                    className={star <= editRating ? 'active' : ''}
                                                    aria-label={`${star} sao`}
                                                >
                                                    <Star
                                                        size={25}
                                                        fill="currentColor"
                                                    />
                                                </button>
                                            ))}
                                        </div>

                                        <label className="my-review-edit-label">
                                            Nội dung đánh giá
                                        </label>

                                        <textarea
                                            value={editComment}
                                            onChange={(e) => setEditComment(e.target.value)}
                                            placeholder="Nhập nội dung đánh giá của bạn..."
                                            rows={4}
                                        />

                                        <div className="my-review-edit-actions">
                                            <button
                                                type="button"
                                                className="my-review-cancel-button"
                                                onClick={handleCancelEdit}
                                                disabled={isSubmitting}
                                            >
                                                <X size={16} />
                                                Hủy
                                            </button>

                                            <button
                                                type="button"
                                                className="my-review-save-button"
                                                onClick={handleUpdateReview}
                                                disabled={isSubmitting}
                                            >
                                                <Save size={16} />
                                                {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="my-review-rating">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star
                                                    key={star}
                                                    size={19}
                                                    fill={star <= review.rating ? 'currentColor' : 'none'}
                                                    className={star <= review.rating ? 'active' : ''}
                                                />
                                            ))}

                                            <span className="my-review-rating-text">
                                                {review.rating}.0 / 5
                                            </span>
                                        </div>

                                        <p className="my-review-comment">
                                            {review.comment || 'Không có nội dung đánh giá.'}
                                        </p>

                                        {review.images?.length > 0 && (
                                            <div className="my-review-images">
                                                {review.images.map((image) => (
                                                    <img
                                                        key={image.id}
                                                        src={image.image_url}
                                                        alt="Hình ảnh đánh giá"
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyReviews;
