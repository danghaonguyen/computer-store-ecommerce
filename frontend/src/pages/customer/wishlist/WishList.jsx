
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

import wishlistService from '../../../services/customer/wishlistService';
import './Wishlist.css';

function formatPrice(price) {
    if (price === null || price === undefined) {
        return 'Chưa có thông tin';
    }

    return `${Number(price).toLocaleString('vi-VN')} đ`;
}

function Wishlist() {
    const [wishlist, setWishlist] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        const fetchWishlist = async () => {
            try {
                const data = await wishlistService.getWishlist();
                setWishlist(data);
            } catch (err) {
                toast.error(
                    err.response?.data?.detail ||
                    'Không thể tải danh sách yêu thích.'
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchWishlist();
    }, []);

    const handleRemove = async (wishlistId) => {
        if (deletingId !== null) return;

        setDeletingId(wishlistId);

        try {
            await wishlistService.removeFromWishlist(wishlistId);

            setWishlist((prev) =>
                prev.filter((item) => item.id !== wishlistId)
            );

            toast.success('Đã xóa sản phẩm khỏi danh sách yêu thích.');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Không thể xóa sản phẩm.'
            );
        } finally {
            setDeletingId(null);
        }
    };

    if (isLoading) {
        return (
            <div className="wishlist-loading">
                Đang tải danh sách yêu thích...
            </div>
        );
    }

    return (
        <div className="wishlist-page">
            <div className="wishlist-container">
                <div className="wishlist-header">
                    <div>
                        <h1>Sản phẩm yêu thích</h1>
                        <p>Danh sách những sản phẩm bạn yêu thích.</p>
                    </div>

                    <span className="wishlist-count">
                        {wishlist.length} sản phẩm
                    </span>
                </div>

                {wishlist.length === 0 ? (
                    <div className="wishlist-empty">
                        <Heart size={48} />

                        <h2>Danh sách yêu thích đang trống</h2>

                        <p>
                            Hãy lưu những sản phẩm bạn yêu thích
                            để dễ dàng tìm lại sau này.
                        </p>

                        <Link to="/products">
                            Khám phá sản phẩm
                        </Link>
                    </div>
                ) : (
                    <div className="wishlist-list">
                        {wishlist.map((item) => {
                            const variant = item.product_variant;
                            const product = variant?.product;

                            const productImage =
                                product?.images?.find(
                                    (image) => image.is_primary
                                ) || product?.images?.[0];

                            return (
                                <div
                                    className="wishlist-card"
                                    key={item.id}
                                >
                                    <div className="wishlist-card-info">
                                        <div className="wishlist-product-image">
                                            {productImage?.image_url ? (
                                                <img
                                                    src={productImage.image_url}
                                                    alt={
                                                        productImage.alt_text ||
                                                        product?.name ||
                                                        variant?.variant_name ||
                                                        'Sản phẩm'
                                                    }
                                                    width="30"
                                                    height="30"
                                                    style={{
                                                        width: '42px',
                                                        height: '42px',
                                                        maxWidth: '42px',
                                                        maxHeight: '42px',
                                                        objectFit: 'contain',
                                                        objectPosition: 'center',
                                                        display: 'block',
                                                    }}
                                                    onError={(event) => {
                                                        event.currentTarget.style.display = 'none';
                                                        event.currentTarget.nextElementSibling.style.display = 'flex';
                                                    }}
                                                />
                                            ) : null}

                                            <div
                                                className="wishlist-image-placeholder"
                                                style={{
                                                    display: productImage?.image_url
                                                        ? 'none'
                                                        : 'flex',
                                                }}
                                            >
                                                <Heart
                                                    size={25}
                                                    strokeWidth={1.6}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <h3>{variant.variant_name}</h3>
                                            <p>Mã SKU: {variant.sku}</p>
                                            <p>
                                                Mã phiên bản: {variant.id}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="wishlist-card-actions">
                                        <strong>
                                            {formatPrice(variant.price)}
                                        </strong>

                                        <Link
                                            to={`/products/${variant.product_id}`}
                                            className="wishlist-view-button"
                                        >
                                            Xem sản phẩm
                                        </Link>

                                        <button
                                            type="button"
                                            className="wishlist-remove-button"
                                            onClick={() =>
                                                handleRemove(item.id)
                                            }
                                            disabled={deletingId !== null}
                                            aria-label="Xóa khỏi danh sách yêu thích"
                                            title="Xóa khỏi danh sách yêu thích"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Wishlist;
