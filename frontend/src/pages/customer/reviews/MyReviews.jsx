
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
                error.response?.data?.detail || 'Failed to load reviews'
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
            toast.success('Review updated successfully');
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Failed to update review'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        if (!window.confirm('Are you sure you want to delete this review?')) {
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

            toast.success('Review deleted successfully');
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Failed to delete review'
            );
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString();
    };

    if (isLoading) {
        return (
            <div className="my-reviews-loading">
                Loading reviews...
            </div>
        );
    }

    return (
        <div className="my-reviews-page">
            <div className="my-reviews-container">
                <div className="my-reviews-header">
                    <div>
                        <span className="my-reviews-subtitle">
                            CUSTOMER FEEDBACK
                        </span>
                        <h2>My Reviews</h2>
                        <p>
                            Manage and keep track of your product reviews.
                        </p>
                    </div>

                    <div className="my-reviews-count">
                        <Star size={18} />
                        <span>{reviews.length} Reviews</span>
                    </div>
                </div>

                {reviews.length === 0 ? (
                    <div className="my-reviews-empty">
                        <div className="my-reviews-empty-icon">
                            <Star size={34} />
                        </div>

                        <h3>You haven't written any reviews yet</h3>
                        <p>
                            Your product reviews will appear here once
                            you share your experience.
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
                                            Reviewed on {formatDate(review.created_at)}
                                        </span>
                                    </div>

                                    <div className="my-review-actions">
                                        <button
                                            type="button"
                                            className="my-review-edit-button"
                                            onClick={() => handleEdit(review)}
                                            title="Edit review"
                                            aria-label="Edit review"
                                        >
                                            <Pencil size={16} />
                                            <span>Edit</span>
                                        </button>

                                        <button
                                            type="button"
                                            className="my-review-delete-button"
                                            onClick={() => handleDeleteReview(review.id)}
                                            title="Delete review"
                                            aria-label="Delete review"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                {editingReview?.id === review.id ? (
                                    <div className="my-review-edit">
                                        <label className="my-review-edit-label">
                                            Your Rating
                                        </label>

                                        <div className="my-review-rating">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    type="button"
                                                    key={star}
                                                    onClick={() => setEditRating(star)}
                                                    className={star <= editRating ? 'active' : ''}
                                                    aria-label={`${star} stars`}
                                                >
                                                    <Star
                                                        size={25}
                                                        fill="currentColor"
                                                    />
                                                </button>
                                            ))}
                                        </div>

                                        <label className="my-review-edit-label">
                                            Your Comment
                                        </label>

                                        <textarea
                                            value={editComment}
                                            onChange={(e) => setEditComment(e.target.value)}
                                            placeholder="Write your review..."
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
                                                Cancel
                                            </button>

                                            <button
                                                type="button"
                                                className="my-review-save-button"
                                                onClick={handleUpdateReview}
                                                disabled={isSubmitting}
                                            >
                                                <Save size={16} />
                                                {isSubmitting ? 'Saving...' : 'Save Changes'}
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
                                            {review.comment || 'No comment'}
                                        </p>

                                        {review.images?.length > 0 && (
                                            <div className="my-review-images">
                                                {review.images.map((image) => (
                                                    <img
                                                        key={image.id}
                                                        src={image.image_url}
                                                        alt="Review"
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
