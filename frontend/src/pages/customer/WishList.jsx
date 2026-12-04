
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

import wishlistService from '../../services/wishlistService';
import './Wishlist.css';

function formatPrice(price) {
    return `$${Number(price).toFixed(2)}`;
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
                    'Failed to load wishlist.'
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

            toast.success('Product removed from wishlist.');
        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                'Failed to remove product.'
            );
        } finally {
            setDeletingId(null);
        }
    };

    if (isLoading) {
        return (
            <div className="wishlist-loading">
                Loading wishlist...
            </div>
        );
    }

    return (
        <div className="wishlist-page">
            <div className="wishlist-container">
                <div className="wishlist-header">
                    <div>
                        <h1>My Wishlist</h1>
                        <p>Your favorite products.</p>
                    </div>

                    <span className="wishlist-count">
                        {wishlist.length} items
                    </span>
                </div>

                {wishlist.length === 0 ? (
                    <div className="wishlist-empty">
                        <Heart size={48} />
                        <h2>Your wishlist is empty</h2>
                        <p>
                            Save products you like and find them here later.
                        </p>

                        <Link to="/products">
                            Explore Products
                        </Link>
                    </div>
                ) : (
                    <div className="wishlist-list">
                        {wishlist.map((item) => {
                            const variant = item.product_variant;

                            return (
                                <div
                                    className="wishlist-card"
                                    key={item.id}
                                >
                                    <div className="wishlist-card-info">
                                        <div className="wishlist-icon">
                                            <Heart size={22} />
                                        </div>

                                        <div>
                                            <h3>{variant.variant_name}</h3>
                                            <p>SKU: {variant.sku}</p>
                                            <p>
                                                Variant ID: {variant.id}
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
                                            View Product
                                        </Link>

                                        <button
                                            type="button"
                                            className="wishlist-remove-button"
                                            onClick={() =>
                                                handleRemove(item.id)
                                            }
                                            disabled={deletingId !== null}
                                            aria-label="Remove from wishlist"
                                            title="Remove from wishlist"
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
