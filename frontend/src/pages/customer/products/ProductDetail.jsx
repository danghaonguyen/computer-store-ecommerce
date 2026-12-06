
import { toast } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    Heart,
    Pencil,
    Trash2,
    X,
    Save,
    Package,
    ShoppingBag,
    MessageSquare
} from 'lucide-react';

import productService from '../../../services/customer/productService';
import wishlistService from '../../../services/customer/wishlistService';
import orderService from '../../../services/customer/orderService';

import {
    createReview,
    getProductReviews,
    getMyReviews,
    updateReview,
    deleteReview
} from '../../../services/customer/reviewService';

import useAuthStore from '../../../stores/authStore';
import useCartStore from '../../../stores/cartStore';
import './ProductDetail.css';

function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const isAuthenticated = useAuthStore(
        (state) => state.isAuthenticated
    );

    const [product, setProduct] = useState(null);
    const [selectedVariantId, setSelectedVariantId] = useState('');
    const [selectedImageId, setSelectedImageId] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [imageError, setImageError] = useState(false);

    const [wishlist, setWishlist] = useState([]);
    const [isWishlistLoading, setIsWishlistLoading] = useState(false);

    const [reviews, setReviews] = useState([]);
    const [myReview, setMyReview] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [isReviewLoading, setIsReviewLoading] = useState(true);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);

    // REVIEW ELIGIBILITY
    const [reviewEligibility, setReviewEligibility] = useState('checking');

    const [editingReviewId, setEditingReviewId] = useState(null);
    const [editRating, setEditRating] = useState(5);
    const [editComment, setEditComment] = useState('');
    const [isUpdatingReview, setIsUpdatingReview] = useState(false);

    const addToCart = useCartStore((state) => state.addToCart);

    // FORMAT PRICE
    const formatPrice = (price) => {
        if (price === null || price === undefined) {
            return 'Contact for price';
        }

        return `${Number(price).toLocaleString('vi-VN')} ₫`;
    };

    // FETCH PRODUCT DETAIL
    useEffect(() => {
        const fetchProduct = async () => {
            setIsLoading(true);
            setError('');
            setProduct(null);
            setSelectedVariantId('');
            setSelectedImageId(null);
            setQuantity(1);
            setImageError(false);

            try {
                const data = await productService.getProductDetail(id);

                setProduct(data);

                // Sort images: primary image first, then sort_order.
                const sortedImages = [...(data.images || [])].sort((a, b) => {
                    if (a.is_primary !== b.is_primary) {
                        return a.is_primary ? -1 : 1;
                    }

                    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
                });

                // Select primary image by default.
                if (sortedImages.length > 0) {
                    setSelectedImageId(sortedImages[0].id);
                }

                if (data.variants?.length > 0) {
                    setSelectedVariantId(data.variants[0].id);
                }
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    'Failed to load product.'
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // FETCH WISHLIST
    useEffect(() => {
        if (!isAuthenticated) {
            setWishlist([]);
            return;
        }

        const fetchWishlist = async () => {
            try {
                const data = await wishlistService.getWishlist();
                setWishlist(data);
            } catch (err) {
                toast.error(
                    err.response?.data?.detail ||
                    'Failed to load wishlist.'
                );
            }
        };

        fetchWishlist();
    }, [isAuthenticated]);

    // FETCH REVIEWS
    useEffect(() => {
        const fetchReviews = async () => {
            setIsReviewLoading(true);
            setReviews([]);
            setMyReview(null);
            setEditingReviewId(null);

            // Fetch public product reviews.
            try {
                const productReviews = await getProductReviews(id);
                setReviews(productReviews);
            } catch (err) {
                toast.error(
                    err.response?.data?.detail ||
                    'Failed to load product reviews.'
                );
            }

            // Fetch personal reviews only when authenticated.
            if (isAuthenticated) {
                try {
                    const myReviews = await getMyReviews();

                    const existingReview = myReviews.find(
                        (review) => review.product_id === Number(id)
                    );

                    setMyReview(existingReview || null);
                } catch (err) {
                    toast.error(
                        err.response?.data?.detail ||
                        'Failed to load your reviews.'
                    );
                }
            }

            setIsReviewLoading(false);
        };

        fetchReviews();
    }, [id, isAuthenticated]);

    // CHECK REVIEW ELIGIBILITY
    useEffect(() => {
        let isActive = true;

        const checkReviewEligibility = async () => {
            if (!isAuthenticated) {
                setReviewEligibility('guest');
                return;
            }

            if (!product) {
                setReviewEligibility('checking');
                return;
            }

            setReviewEligibility('checking');

            try {
                const orders = await orderService.getOrders();

                // Get all variant IDs belonging to the current product.
                const productVariantIds = new Set(
                    (product.variants || []).map(
                        (variant) => Number(variant.id)
                    )
                );

                // A customer can review only if a delivered order
                // contains at least one variant of this product.
                const canReview = Array.isArray(orders) && orders.some(
                    (order) =>
                        order.status === 'DELIVERED' &&
                        Array.isArray(order.items) &&
                        order.items.some((item) =>
                            productVariantIds.has(
                                Number(item.product_variant_id)
                            )
                        )
                );

                if (isActive) {
                    setReviewEligibility(
                        canReview ? 'eligible' : 'ineligible'
                    );
                }
            } catch (err) {
                if (isActive) {
                    setReviewEligibility('error');

                    toast.error(
                        err.response?.data?.detail ||
                        'Failed to verify review eligibility.'
                    );
                }
            }
        };

        checkReviewEligibility();

        return () => {
            isActive = false;
        };
    }, [id, isAuthenticated, product]);

    // SORT PRODUCT IMAGES
    const productImages = [...(product?.images || [])].sort((a, b) => {
        if (a.is_primary !== b.is_primary) {
            return a.is_primary ? -1 : 1;
        }

        return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    });

    // SELECTED PRODUCT IMAGE
    const selectedImage =
        productImages.find((image) => image.id === selectedImageId) ||
        productImages[0] ||
        null;

    // SELECTED VARIANT
    const selectedVariant = product?.variants?.find(
        (variant) => variant.id === selectedVariantId
    );

    // WISHLIST ITEM
    const wishlistItem = wishlist.find(
        (item) => item.product_variant_id === selectedVariantId
    );

    const isInWishlist = Boolean(wishlistItem);

    // TOGGLE WISHLIST
    const handleToggleWishlist = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to use wishlist.');
            navigate('/login');
            return;
        }

        if (!selectedVariant || !selectedVariant.is_active) {
            toast.error('Please select an available product variant.');
            return;
        }

        if (isWishlistLoading) return;

        setIsWishlistLoading(true);

        try {
            if (wishlistItem) {
                await wishlistService.removeFromWishlist(wishlistItem.id);

                setWishlist((prev) =>
                    prev.filter((item) => item.id !== wishlistItem.id)
                );

                toast.success('Removed from wishlist.');
            } else {
                const newItem = await wishlistService.addToWishlist(
                    selectedVariantId
                );

                setWishlist((prev) => [...prev, newItem]);

                toast.success('Added to wishlist!');
            }
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Failed to update wishlist.'
            );
        } finally {
            setIsWishlistLoading(false);
        }
    };

    // ADD TO CART
    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to add products to cart.');
            navigate('/login');
            return;
        }

        if (!selectedVariant || !selectedVariant.is_active) {
            toast.error('Please select an available product variant.');
            return;
        }

        try {
            await addToCart(selectedVariantId, quantity);
            toast.success('Product added to cart!');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Failed to add product to cart.'
            );
        }
    };

    // SUBMIT REVIEW
    const handleSubmitReview = async (event) => {
        event.preventDefault();

        if (!isAuthenticated) {
            toast.error('Please login to write a review.');
            navigate('/login');
            return;
        }

        if (reviewEligibility !== 'eligible') {
            toast.error(
                'You can only review products from delivered orders.'
            );
            return;
        }

        if (myReview) {
            toast.error('You have already reviewed this product.');
            return;
        }

        if (isSubmittingReview) return;

        try {
            setIsSubmittingReview(true);

            const newReview = await createReview({
                product_id: Number(id),
                rating: reviewRating,
                comment: reviewComment.trim() || null,
                images: []
            });

            setReviews((prev) => [newReview, ...prev]);
            setMyReview(newReview);
            setReviewComment('');
            setReviewRating(5);

            toast.success('Review submitted successfully!');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Failed to submit review.'
            );
        } finally {
            setIsSubmittingReview(false);
        }
    };

    // EDIT REVIEW
    const handleEditReview = (review) => {
        if (!isAuthenticated) return;

        setEditingReviewId(review.id);
        setEditRating(review.rating);
        setEditComment(review.comment || '');
    };

    // CANCEL EDIT
    const handleCancelEdit = () => {
        setEditingReviewId(null);
        setEditRating(5);
        setEditComment('');
    };

    // UPDATE REVIEW
    const handleUpdateReview = async (reviewId) => {
        if (!isAuthenticated || isUpdatingReview) return;

        try {
            setIsUpdatingReview(true);

            const updatedReview = await updateReview(reviewId, {
                rating: editRating,
                comment: editComment.trim() || null
            });

            setReviews((prev) =>
                prev.map((review) =>
                    review.id === reviewId
                        ? { ...review, ...updatedReview }
                        : review
                )
            );

            setMyReview(updatedReview);
            handleCancelEdit();

            toast.success('Review updated successfully.');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Failed to update review.'
            );
        } finally {
            setIsUpdatingReview(false);
        }
    };

    // DELETE REVIEW
    const handleDeleteReview = async (reviewId) => {
        if (!isAuthenticated) return;

        if (!window.confirm('Are you sure you want to delete this review?')) {
            return;
        }

        try {
            await deleteReview(reviewId);

            setReviews((prev) =>
                prev.filter((review) => review.id !== reviewId)
            );

            setMyReview(null);
            handleCancelEdit();

            toast.success('Review deleted successfully.');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Failed to delete review.'
            );
        }
    };

    // LOADING STATE
    if (isLoading) {
        return (
            <div className="product-detail-state">
                <div className="product-detail-spinner" />
                <p>Loading product details...</p>
            </div>
        );
    }

    // ERROR STATE
    if (error || !product) {
        return (
            <div className="product-detail-state">
                <Package size={42} />
                <h2>Product not found</h2>
                <p>{error || 'This product may no longer be available.'}</p>
                <Link to="/products">Back to Products</Link>
            </div>
        );
    }

    return (
        <div className="product-detail-page">

            {/* BREADCRUMB */}
            <div className="product-detail-breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <Link to="/products">Products</Link>
                <span>/</span>
                <span>{product.name}</span>
            </div>

            {/* PRODUCT INFORMATION */}
            <div className="product-detail-container">

                {/* PRODUCT IMAGE GALLERY */}
                <div className="product-detail-gallery">

                    {/* MAIN IMAGE */}
                    <div className="product-detail-image">
                        {!imageError && selectedImage?.image_url ? (
                            <img
                                key={selectedImage.id}
                                src={selectedImage.image_url}
                                alt={selectedImage.alt_text || product.name}
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <div className="product-detail-image-placeholder">
                                <Package size={48} strokeWidth={1.5} />
                                <span>Product image unavailable</span>
                            </div>
                        )}
                    </div>

                    {/* IMAGE THUMBNAILS */}
                    {productImages.length > 1 && (
                        <div className="product-detail-thumbnails">
                            {productImages.map((image) => (
                                <button
                                    key={image.id}
                                    type="button"
                                    className={`product-detail-thumbnail ${
                                        selectedImage?.id === image.id
                                            ? 'active'
                                            : ''
                                    }`}
                                    onClick={() => {
                                        setSelectedImageId(image.id);
                                        setImageError(false);
                                    }}
                                    aria-label={`View image ${image.id}`}
                                >
                                    <img
                                        src={image.image_url}
                                        alt={image.alt_text || product.name}
                                        onError={(event) => {
                                            event.currentTarget.style.visibility = 'hidden';
                                        }}
                                    />

                                    {image.is_primary && (
                                        <span className="product-detail-primary-label">
                                            Main
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                </div>

                {/* PRODUCT INFO */}
                <div className="product-detail-info">

                    {/* WISHLIST BUTTON */}
                    {isAuthenticated && (
                        <button
                            type="button"
                            className={`product-detail-wishlist ${
                                isInWishlist ? 'active' : ''
                            }`}
                            aria-label={
                                isInWishlist
                                    ? 'Remove from wishlist'
                                    : 'Add to wishlist'
                            }
                            title={
                                isInWishlist
                                    ? 'Remove from wishlist'
                                    : 'Add to wishlist'
                            }
                            onClick={handleToggleWishlist}
                            disabled={
                                !selectedVariant ||
                                !selectedVariant.is_active ||
                                isWishlistLoading
                            }
                        >
                            <Heart
                                size={20}
                                fill={isInWishlist ? 'currentColor' : 'none'}
                            />
                        </button>
                    )}

                    <span className="product-detail-eyebrow">
                        PRODUCT DETAILS
                    </span>

                    <h1>{product.name}</h1>

                    {/* DESCRIPTION */}
                    {product.description && (
                        <p className="product-detail-description">
                            {product.description}
                        </p>
                    )}

                    {/* PRICE */}
                    <div className="product-detail-price-section">
                        <span>Price</span>

                        <p className="product-detail-price">
                            {selectedVariant
                                ? formatPrice(selectedVariant.price)
                                : 'Unavailable'}
                        </p>
                    </div>

                    {/* VARIANTS */}
                    <div className="product-detail-variants">
                        <div className="product-detail-variants-header">
                            <h3>Select Variant</h3>

                            <span>
                                {selectedVariant?.variant_name || ''}
                            </span>
                        </div>

                        {product.variants?.length > 0 ? (
                            product.variants.map((variant) => (
                                <label
                                    key={variant.id}
                                    className={
                                        selectedVariantId === variant.id
                                            ? 'selected'
                                            : ''
                                    }
                                >
                                    <input
                                        type="radio"
                                        name="product-variant"
                                        value={variant.id}
                                        checked={
                                            selectedVariantId === variant.id
                                        }
                                        onChange={() => {
                                            setSelectedVariantId(variant.id);
                                            setQuantity(1);
                                        }}
                                    />

                                    <span className="variant-name">
                                        {variant.variant_name}
                                    </span>

                                    <span className="variant-price">
                                        {formatPrice(variant.price)}
                                    </span>
                                </label>
                            ))
                        ) : (
                            <p className="product-detail-no-variants">
                                No variants available.
                            </p>
                        )}
                    </div>

                    {/* AVAILABILITY */}
                    <div
                        className={`product-detail-stock ${
                            selectedVariant?.is_active
                                ? 'available'
                                : 'unavailable'
                        }`}
                    >
                        <span />
                        {selectedVariant?.is_active
                            ? 'Available'
                            : 'Out of Stock'}
                    </div>

                    {/* PURCHASE ACTIONS */}
                    {isAuthenticated && (
                        <div className="product-detail-purchase">

                            {/* QUANTITY */}
                            <div className="product-detail-quantity">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setQuantity((prev) => Math.max(1, prev - 1))
                                    }
                                    disabled={quantity <= 1}
                                    aria-label="Decrease quantity"
                                >
                                    −
                                </button>

                                <span>{quantity}</span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setQuantity((prev) => prev + 1)
                                    }
                                    aria-label="Increase quantity"
                                >
                                    +
                                </button>
                            </div>

                            {/* ADD TO CART */}
                            <button
                                type="button"
                                className="product-detail-add-cart"
                                onClick={handleAddToCart}
                                disabled={
                                    !selectedVariant ||
                                    !selectedVariant.is_active
                                }
                            >
                                <ShoppingBag size={19} />
                                Add to Cart
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* CUSTOMER REVIEWS */}
            <section className="product-reviews">

                <div className="product-reviews-heading">
                    <span className="product-detail-eyebrow">
                        CUSTOMER FEEDBACK
                    </span>

                    <h2>Customer Reviews</h2>

                    <p>
                        See what customers say about this product.
                    </p>
                </div>

                {isReviewLoading ? (
                    <div className="product-review-loading">
                        Loading reviews...
                    </div>
                ) : (
                    <>
                        {/* REVIEW LIST */}
                        {reviews.length > 0 ? (
                            <div className="product-reviews-list">
                                {reviews.map((review) => {
                                    const reviewerName =
                                        review.user?.full_name ||
                                        review.user?.username ||
                                        'Customer';

                                    return (
                                        <div
                                            className="product-review-item"
                                            key={review.id}
                                        >
                                            <div className="product-review-header">
                                                <div className="product-review-user">
                                                    <div className="product-review-avatar">
                                                        {reviewerName
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {reviewerName}
                                                        </strong>

                                                        <span>
                                                            {new Date(
                                                                review.created_at
                                                            ).toLocaleDateString('vi-VN')}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* EDIT REVIEW */}
                                            {isAuthenticated &&
                                                editingReviewId === review.id ? (
                                                <div className="product-review-edit">
                                                    <label>Rating</label>

                                                    <div className="product-review-rating-select">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <button
                                                                key={star}
                                                                type="button"
                                                                className={
                                                                    star <= editRating
                                                                        ? 'active'
                                                                        : ''
                                                                }
                                                                onClick={() =>
                                                                    setEditRating(star)
                                                                }
                                                            >
                                                                ★
                                                            </button>
                                                        ))}
                                                    </div>

                                                    <label
                                                        htmlFor={`edit-review-${review.id}`}
                                                    >
                                                        Your Comment
                                                    </label>

                                                    <textarea
                                                        id={`edit-review-${review.id}`}
                                                        value={editComment}
                                                        onChange={(event) =>
                                                            setEditComment(
                                                                event.target.value
                                                            )
                                                        }
                                                        placeholder="Write your review..."
                                                    />

                                                    <div className="product-review-edit-actions">
                                                        <button
                                                            type="button"
                                                            onClick={handleCancelEdit}
                                                            disabled={isUpdatingReview}
                                                        >
                                                            <X size={16} />
                                                            Cancel
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleUpdateReview(review.id)
                                                            }
                                                            disabled={isUpdatingReview}
                                                        >
                                                            <Save size={16} />
                                                            {isUpdatingReview
                                                                ? 'Saving...'
                                                                : 'Save'}
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    {/* REVIEW RATING */}
                                                    <div className="product-review-rating">
                                                        {'★'.repeat(review.rating)}
                                                        {'☆'.repeat(5 - review.rating)}
                                                    </div>

                                                    {/* REVIEW COMMENT */}
                                                    <p className="product-review-comment">
                                                        {review.comment || 'No comment.'}
                                                    </p>

                                                    {/* REVIEW IMAGES */}
                                                    {review.images?.length > 0 && (
                                                        <div className="product-review-images">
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

                                            {/* REVIEW ACTIONS */}
                                            {isAuthenticated &&
                                                myReview?.id === review.id &&
                                                editingReviewId !== review.id && (
                                                    <div className="product-review-actions">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleEditReview(review)
                                                            }
                                                        >
                                                            <Pencil size={15} />
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteReview(review.id)
                                                            }
                                                        >
                                                            <Trash2 size={15} />
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="product-reviews-empty">
                                <MessageSquare size={36} strokeWidth={1.5} />
                                <h3>No reviews yet</h3>
                                <p>Be the first to share your experience.</p>
                            </div>
                        )}

                        {/* REVIEW FORM */}
                        <div className="product-review-form">
                            <h3>Write a Review</h3>

                            {!isAuthenticated ? (
                                <p className="product-review-already">
                                    Please <Link to="/login">login</Link> to write a review.
                                </p>
                            ) : myReview ? (
                                <p className="product-review-already">
                                    You have already reviewed this product.
                                </p>
                            ) : reviewEligibility === 'checking' ? (
                                <p className="product-review-already">
                                    Checking review eligibility...
                                </p>
                            ) : reviewEligibility === 'ineligible' ? (
                                <p className="product-review-already">
                                    You can only review products from delivered orders.
                                </p>
                            ) : reviewEligibility === 'error' ? (
                                <p className="product-review-already">
                                    Unable to verify your review eligibility. Please try again later.
                                </p>
                            ) : reviewEligibility === 'eligible' ? (
                                <form onSubmit={handleSubmitReview}>
                                    <label>Rating</label>

                                    <div className="product-review-rating-select">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                className={
                                                    star <= reviewRating
                                                        ? 'active'
                                                        : ''
                                                }
                                                onClick={() =>
                                                    setReviewRating(star)
                                                }
                                                aria-label={`${star} stars`}
                                            >
                                                ★
                                            </button>
                                        ))}
                                    </div>

                                    <label htmlFor="review-comment">
                                        Your Comment
                                    </label>

                                    <textarea
                                        id="review-comment"
                                        value={reviewComment}
                                        onChange={(event) =>
                                            setReviewComment(event.target.value)
                                        }
                                        placeholder="Share your experience with this product..."
                                    />

                                    <button
                                        type="submit"
                                        disabled={isSubmittingReview}
                                    >
                                        {isSubmittingReview
                                            ? 'Submitting...'
                                            : 'Submit Review'}
                                    </button>
                                </form>
                            ) : null}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}

export default ProductDetail;
