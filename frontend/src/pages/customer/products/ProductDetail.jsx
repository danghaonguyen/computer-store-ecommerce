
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
    MessageSquare,
    AlertTriangle,
    Loader2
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

    // KIỂM TRA ĐIỀU KIỆN ĐÁNH GIÁ
    const [reviewEligibility, setReviewEligibility] = useState('checking');

    const [editingReviewId, setEditingReviewId] = useState(null);
    const [editRating, setEditRating] = useState(5);
    const [editComment, setEditComment] = useState('');
    const [isUpdatingReview, setIsUpdatingReview] = useState(false);

    // MODAL XÁC NHẬN XÓA ĐÁNH GIÁ
    const [deletingReviewId, setDeletingReviewId] = useState(null);
    const [isDeletingReview, setIsDeletingReview] = useState(false);

    const addToCart = useCartStore((state) => state.addToCart);

    // ĐỊNH DẠNG GIÁ TIỀN
    const formatPrice = (price) => {
        if (price === null || price === undefined) {
            return 'Liên hệ để biết giá';
        }

        return `${Number(price).toLocaleString('vi-VN')} ₫`;
    };

    // LẤY THÔNG TIN CHI TIẾT SẢN PHẨM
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

                const sortedImages = [...(data.images || [])].sort((a, b) => {
                    if (a.is_primary !== b.is_primary) {
                        return a.is_primary ? -1 : 1;
                    }

                    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
                });

                if (sortedImages.length > 0) {
                    setSelectedImageId(sortedImages[0].id);
                }

                if (data.variants?.length > 0) {
                    setSelectedVariantId(data.variants[0].id);
                }
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    'Không thể tải thông tin sản phẩm.'
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // LẤY DANH SÁCH SẢN PHẨM YÊU THÍCH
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
                    'Không thể tải danh sách sản phẩm yêu thích.'
                );
            }
        };

        fetchWishlist();
    }, [isAuthenticated]);

    // LẤY DANH SÁCH ĐÁNH GIÁ
    useEffect(() => {
        const fetchReviews = async () => {
            setIsReviewLoading(true);
            setReviews([]);
            setMyReview(null);
            setEditingReviewId(null);

            try {
                const productReviews = await getProductReviews(id);
                setReviews(productReviews);
            } catch (err) {
                toast.error(
                    err.response?.data?.detail ||
                    'Không thể tải danh sách đánh giá sản phẩm.'
                );
            }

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
                        'Không thể tải đánh giá của bạn.'
                    );
                }
            }

            setIsReviewLoading(false);
        };

        fetchReviews();
    }, [id, isAuthenticated]);

    // KIỂM TRA ĐIỀU KIỆN ĐƯỢC PHÉP ĐÁNH GIÁ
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

                const productVariantIds = new Set(
                    (product.variants || []).map(
                        (variant) => Number(variant.id)
                    )
                );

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
                        'Không thể kiểm tra điều kiện đánh giá sản phẩm.'
                    );
                }
            }
        };

        checkReviewEligibility();

        return () => {
            isActive = false;
        };
    }, [id, isAuthenticated, product]);

    // SẮP XẾP HÌNH ẢNH SẢN PHẨM
    const productImages = [...(product?.images || [])].sort((a, b) => {
        if (a.is_primary !== b.is_primary) {
            return a.is_primary ? -1 : 1;
        }

        return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    });

    // HÌNH ẢNH ĐƯỢC CHỌN
    const selectedImage =
        productImages.find((image) => image.id === selectedImageId) ||
        productImages[0] ||
        null;

    // PHIÊN BẢN SẢN PHẨM ĐƯỢC CHỌN
    const selectedVariant = product?.variants?.find(
        (variant) => variant.id === selectedVariantId
    );

    // SẢN PHẨM TRONG DANH SÁCH YÊU THÍCH
    const wishlistItem = wishlist.find(
        (item) => item.product_variant_id === selectedVariantId
    );

    const isInWishlist = Boolean(wishlistItem);

    // THÊM / XÓA SẢN PHẨM YÊU THÍCH
    const handleToggleWishlist = async () => {
        if (!isAuthenticated) {
            toast.error('Vui lòng đăng nhập để sử dụng danh sách yêu thích.');
            navigate('/login');
            return;
        }

        if (!selectedVariant || !selectedVariant.is_active) {
            toast.error('Vui lòng chọn phiên bản sản phẩm còn kinh doanh.');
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

                toast.success('Đã xóa sản phẩm khỏi danh sách yêu thích.');
            } else {
                const newItem = await wishlistService.addToWishlist(
                    selectedVariantId
                );

                setWishlist((prev) => [...prev, newItem]);

                toast.success('Đã thêm sản phẩm vào danh sách yêu thích!');
            }
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Không thể cập nhật danh sách yêu thích.'
            );
        } finally {
            setIsWishlistLoading(false);
        }
    };

    // THÊM VÀO GIỎ HÀNG
    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            toast.error('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
            navigate('/login');
            return;
        }

        if (!selectedVariant || !selectedVariant.is_active) {
            toast.error('Vui lòng chọn phiên bản sản phẩm còn kinh doanh.');
            return;
        }

        try {
            await addToCart(selectedVariantId, quantity);
            toast.success('Đã thêm sản phẩm vào giỏ hàng!');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Không thể thêm sản phẩm vào giỏ hàng.'
            );
        }
    };

    // GỬI ĐÁNH GIÁ
    const handleSubmitReview = async (event) => {
        event.preventDefault();

        if (!isAuthenticated) {
            toast.error('Vui lòng đăng nhập để viết đánh giá.');
            navigate('/login');
            return;
        }

        if (reviewEligibility !== 'eligible') {
            toast.error(
                'Bạn chỉ có thể đánh giá sản phẩm trong đơn hàng đã giao thành công.'
            );
            return;
        }

        if (myReview) {
            toast.error('Bạn đã đánh giá sản phẩm này.');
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

            toast.success('Gửi đánh giá thành công!');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Không thể gửi đánh giá. Vui lòng thử lại.'
            );
        } finally {
            setIsSubmittingReview(false);
        }
    };

    // CHỈNH SỬA ĐÁNH GIÁ
    const handleEditReview = (review) => {
        if (!isAuthenticated) return;

        setEditingReviewId(review.id);
        setEditRating(review.rating);
        setEditComment(review.comment || '');
    };

    // HỦY CHỈNH SỬA
    const handleCancelEdit = () => {
        setEditingReviewId(null);
        setEditRating(5);
        setEditComment('');
    };

    // CẬP NHẬT ĐÁNH GIÁ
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

            toast.success('Cập nhật đánh giá thành công.');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Không thể cập nhật đánh giá.'
            );
        } finally {
            setIsUpdatingReview(false);
        }
    };

    // MỞ MODAL XÁC NHẬN XÓA
    const handleDeleteReview = (reviewId) => {
        if (!isAuthenticated || isDeletingReview) return;

        setDeletingReviewId(reviewId);
    };

    // ĐÓNG MODAL XÁC NHẬN XÓA
    const handleCloseDeleteModal = () => {
        if (isDeletingReview) return;

        setDeletingReviewId(null);
    };

    // THỰC HIỆN XÓA ĐÁNH GIÁ
    const confirmDeleteReview = async () => {
        if (!deletingReviewId || isDeletingReview) return;

        const reviewId = deletingReviewId;

        try {
            setIsDeletingReview(true);

            await deleteReview(reviewId);

            setReviews((prev) =>
                prev.filter((review) => review.id !== reviewId)
            );

            setMyReview(null);
            handleCancelEdit();
            setDeletingReviewId(null);

            toast.success('Đã xóa đánh giá thành công.');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Không thể xóa đánh giá.'
            );
        } finally {
            setIsDeletingReview(false);
        }
    };

    // ĐÓNG MODAL BẰNG PHÍM ESCAPE
    useEffect(() => {
        if (!deletingReviewId) return;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !isDeletingReview) {
                handleCloseDeleteModal();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [deletingReviewId, isDeletingReview]);

    // TRẠNG THÁI ĐANG TẢI
    if (isLoading) {
        return (
            <div className="product-detail-state">
                <div className="product-detail-spinner" />
                <p>Đang tải thông tin sản phẩm...</p>
            </div>
        );
    }

    // TRẠNG THÁI LỖI
    if (error || !product) {
        return (
            <div className="product-detail-state">
                <Package size={42} />
                <h2>Không tìm thấy sản phẩm</h2>
                <p>{error || 'Sản phẩm này có thể không còn tồn tại.'}</p>
                <Link to="/products">Quay lại danh sách sản phẩm</Link>
            </div>
        );
    }

    return (
        <div className="product-detail-page">

            {/* ĐƯỜNG DẪN */}
            <div className="product-detail-breadcrumb">
                <Link to="/">Trang chủ</Link>
                <span>/</span>
                <Link to="/products">Sản phẩm</Link>
                <span>/</span>
                <span>{product.name}</span>
            </div>

            {/* THÔNG TIN SẢN PHẨM */}
            <div className="product-detail-container">

                {/* THƯ VIỆN HÌNH ẢNH */}
                <div className="product-detail-gallery">

                    {/* HÌNH ẢNH CHÍNH */}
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
                                <span>Không có hình ảnh sản phẩm</span>
                            </div>
                        )}
                    </div>

                    {/* ẢNH THU NHỎ */}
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
                                    aria-label={`Xem hình ảnh ${image.id}`}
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
                                            Ảnh chính
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                </div>

                {/* THÔNG TIN CHI TIẾT */}
                <div className="product-detail-info">

                    {/* NÚT YÊU THÍCH */}
                    {isAuthenticated && (
                        <button
                            type="button"
                            className={`product-detail-wishlist ${
                                isInWishlist ? 'active' : ''
                            }`}
                            aria-label={
                                isInWishlist
                                    ? 'Xóa khỏi danh sách yêu thích'
                                    : 'Thêm vào danh sách yêu thích'
                            }
                            title={
                                isInWishlist
                                    ? 'Xóa khỏi danh sách yêu thích'
                                    : 'Thêm vào danh sách yêu thích'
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
                        THÔNG TIN SẢN PHẨM
                    </span>

                    <h1>{product.name}</h1>

                    {/* MÔ TẢ SẢN PHẨM */}
                    {product.description && (
                        <p className="product-detail-description">
                            {product.description}
                        </p>
                    )}

                    {/* GIÁ SẢN PHẨM */}
                    <div className="product-detail-price-section">
                        <span>Giá bán</span>

                        <p className="product-detail-price">
                            {selectedVariant
                                ? formatPrice(selectedVariant.price)
                                : 'Không có sẵn'}
                        </p>
                    </div>

                    {/* PHIÊN BẢN SẢN PHẨM */}
                    <div className="product-detail-variants">
                        <div className="product-detail-variants-header">
                            <h3>Chọn phiên bản</h3>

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
                                Sản phẩm hiện chưa có phiên bản nào.
                            </p>
                        )}
                    </div>

                    {/* TRẠNG THÁI KINH DOANH */}
                    <div
                        className={`product-detail-stock ${
                            selectedVariant?.is_active
                                ? 'available'
                                : 'unavailable'
                        }`}
                    >
                        <span />
                        {selectedVariant?.is_active
                            ? 'Đang kinh doanh'
                            : 'Hết hàng'}
                    </div>

                    {/* THAO TÁC MUA HÀNG */}
                    {isAuthenticated && (
                        <div className="product-detail-purchase">

                            {/* SỐ LƯỢNG */}
                            <div className="product-detail-quantity">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setQuantity((prev) => Math.max(1, prev - 1))
                                    }
                                    disabled={quantity <= 1}
                                    aria-label="Giảm số lượng"
                                >
                                    −
                                </button>

                                <span>{quantity}</span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setQuantity((prev) => prev + 1)
                                    }
                                    aria-label="Tăng số lượng"
                                >
                                    +
                                </button>
                            </div>

                            {/* THÊM VÀO GIỎ HÀNG */}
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
                                Thêm vào giỏ hàng
                            </button>
                        </div>
                    )}
                </div>
            </div>

                        {/* THÔNG SỐ KỸ THUẬT */}
            {product.attributes?.length > 0 && (
                <section className="product-attributes">
                    <div className="product-attributes-heading">
                        <span className="product-detail-eyebrow">
                            PRODUCT SPECIFICATIONS
                        </span>

                        <h2>Thông số kỹ thuật</h2>
                    </div>

                    <div className="product-attributes-list">
                        {product.attributes.map((attribute) => (
                            <div
                                key={attribute.id}
                                className="product-attribute-item"
                            >
                                <span className="product-attribute-name">
                                    {attribute.attribute_name}
                                </span>

                                <span className="product-attribute-value">
                                    {attribute.attribute_value}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* ĐÁNH GIÁ SẢN PHẨM */}
            <section className="product-reviews">

                <div className="product-reviews-heading">
                    <span className="product-detail-eyebrow">
                        PHẢN HỒI TỪ KHÁCH HÀNG
                    </span>

                    <h2>Đánh giá sản phẩm</h2>

                    <p>
                        Xem nhận xét và đánh giá từ những khách hàng đã mua sản phẩm.
                    </p>
                </div>

                {isReviewLoading ? (
                    <div className="product-review-loading">
                        Đang tải đánh giá...
                    </div>
                ) : (
                    <>
                        {/* DANH SÁCH ĐÁNH GIÁ */}
                        {reviews.length > 0 ? (
                            <div className="product-reviews-list">
                                {reviews.map((review) => {
                                    const reviewerName =
                                        review.user?.full_name ||
                                        review.user?.username ||
                                        'Khách hàng';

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

                                            {/* CHỈNH SỬA ĐÁNH GIÁ */}
                                            {isAuthenticated &&
                                                editingReviewId === review.id ? (
                                                <div className="product-review-edit">
                                                    <label>Đánh giá</label>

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
                                                        Nội dung đánh giá
                                                    </label>

                                                    <textarea
                                                        id={`edit-review-${review.id}`}
                                                        value={editComment}
                                                        onChange={(event) =>
                                                            setEditComment(
                                                                event.target.value
                                                            )
                                                        }
                                                        placeholder="Nhập nội dung đánh giá..."
                                                    />

                                                    <div className="product-review-edit-actions">
                                                        <button
                                                            type="button"
                                                            onClick={handleCancelEdit}
                                                            disabled={isUpdatingReview}
                                                        >
                                                            <X size={16} />
                                                            Hủy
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
                                                                ? 'Đang lưu...'
                                                                : 'Lưu thay đổi'}
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    {/* SỐ SAO ĐÁNH GIÁ */}
                                                    <div className="product-review-rating">
                                                        {'★'.repeat(review.rating)}
                                                        {'☆'.repeat(5 - review.rating)}
                                                    </div>

                                                    {/* NỘI DUNG ĐÁNH GIÁ */}
                                                    <p className="product-review-comment">
                                                        {review.comment || 'Không có nhận xét.'}
                                                    </p>

                                                    {/* HÌNH ẢNH ĐÁNH GIÁ */}
                                                    {review.images?.length > 0 && (
                                                        <div className="product-review-images">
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

                                            {/* THAO TÁC ĐÁNH GIÁ */}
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
                                                            Chỉnh sửa
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteReview(review.id)
                                                            }
                                                        >
                                                            <Trash2 size={15} />
                                                            Xóa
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
                                <h3>Chưa có đánh giá</h3>
                                <p>Hãy là người đầu tiên chia sẻ cảm nhận về sản phẩm này.</p>
                            </div>
                        )}

                        {/* BIỂU MẪU ĐÁNH GIÁ */}
                        <div className="product-review-form">
                            <h3>Viết đánh giá</h3>

                            {!isAuthenticated ? (
                                <p className="product-review-already">
                                    Vui lòng <Link to="/login">đăng nhập</Link> để viết đánh giá.
                                </p>
                            ) : myReview ? (
                                <p className="product-review-already">
                                    Bạn đã đánh giá sản phẩm này.
                                </p>
                            ) : reviewEligibility === 'checking' ? (
                                <p className="product-review-already">
                                    Đang kiểm tra điều kiện đánh giá...
                                </p>
                            ) : reviewEligibility === 'ineligible' ? (
                                <p className="product-review-already">
                                    Bạn chỉ có thể đánh giá sản phẩm trong đơn hàng đã giao thành công.
                                </p>
                            ) : reviewEligibility === 'error' ? (
                                <p className="product-review-already">
                                    Không thể kiểm tra điều kiện đánh giá. Vui lòng thử lại sau.
                                </p>
                            ) : reviewEligibility === 'eligible' ? (
                                <form onSubmit={handleSubmitReview}>
                                    <label>Đánh giá</label>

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
                                                aria-label={`${star} sao`}
                                            >
                                                ★
                                            </button>
                                        ))}
                                    </div>

                                    <label htmlFor="review-comment">
                                        Nội dung đánh giá
                                    </label>

                                    <textarea
                                        id="review-comment"
                                        value={reviewComment}
                                        onChange={(event) =>
                                            setReviewComment(event.target.value)
                                        }
                                        placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
                                    />

                                    <button
                                        type="submit"
                                        disabled={isSubmittingReview}
                                    >
                                        {isSubmittingReview
                                            ? 'Đang gửi...'
                                            : 'Gửi đánh giá'}
                                    </button>
                                </form>
                            ) : null}
                        </div>
                    </>
                )}
            </section>

            {/* MODAL XÁC NHẬN XÓA ĐÁNH GIÁ */}
            {deletingReviewId !== null && (
                <div
                    className="delete-review-modal-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isDeletingReview
                        ) {
                            handleCloseDeleteModal();
                        }
                    }}
                >
                    <div
                        className="delete-review-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-review-modal-title"
                        aria-describedby="delete-review-modal-description"
                    >
                        <div className="delete-review-modal-icon">
                            <AlertTriangle size={27} strokeWidth={1.8} />
                        </div>

                        <h3 id="delete-review-modal-title">
                            Xác nhận xóa đánh giá
                        </h3>

                        <p id="delete-review-modal-description">
                            Bạn có chắc chắn muốn xóa đánh giá này không?
                            Nội dung đánh giá sẽ bị xóa và không thể khôi phục.
                        </p>

                        <div className="delete-review-modal-actions">
                            <button
                                type="button"
                                className="delete-review-cancel"
                                onClick={handleCloseDeleteModal}
                                disabled={isDeletingReview}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className="delete-review-confirm"
                                onClick={confirmDeleteReview}
                                disabled={isDeletingReview}
                            >
                                {isDeletingReview ? (
                                    <>
                                        <Loader2
                                            size={16}
                                            className="delete-review-loading-icon"
                                        />
                                        Đang xóa...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={16} />
                                        Xóa đánh giá
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProductDetail;
