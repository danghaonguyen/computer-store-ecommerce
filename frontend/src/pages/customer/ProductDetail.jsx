
import { toast } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart } from 'lucide-react';

import productService from '../../services/productService';
import wishlistService from '../../services/wishlistService';
import useCartStore from '../../stores/cartStore';
import './ProductDetail.css';

function ProductDetail() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [selectedVariantId, setSelectedVariantId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [wishlist, setWishlist] = useState([]);
    const [isWishlistLoading, setIsWishlistLoading] = useState(false);

    const addToCart = useCartStore((state) => state.addToCart);

    useEffect(() => {
        const fetchProduct = async () => {
            setIsLoading(true);
            setError('');
            setProduct(null);
            setSelectedVariantId('');

            try {
                const data = await productService.getProductDetail(id);

                setProduct(data);

                if (data.variants?.length > 0) {
                    setSelectedVariantId(data.variants[0].id);
                }
            } catch (err) {
                setError(
                    err.response?.data?.detail || 'Failed to load product.'
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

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
            }
        };

        fetchWishlist();
    }, []);

    const formatPrice = (price) =>
        `$${Number(price).toFixed(2)}`;

    const selectedVariant = product?.variants?.find(
        (variant) => variant.id === selectedVariantId
    );

    const wishlistItem = wishlist.find(
        (item) => item.product_variant_id === selectedVariantId
    );

    const isInWishlist = Boolean(wishlistItem);

    const handleToggleWishlist = async () => {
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

    const handleAddToCart = async () => {
        if (!selectedVariant || !selectedVariant.is_active) {
            toast.error('Please select an available product variant.');
            return;
        }

        try {
            await addToCart(selectedVariantId, quantity);
            toast.success('Product added to cart!');
        } catch (err) {
            toast.error(
                err.response?.data?.detail || 'Failed to add product to cart.'
            );
        }
    };

    if (isLoading) {
        return (
            <div className="product-detail-container">
                Loading...
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="product-detail-container">
                {error || 'Product not found.'}
            </div>
        );
    }

    return (
        <div className="product-detail-page">
            <div className="breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <Link to="/products">Products</Link>
                <span>/</span>
                <span>{product.name}</span>
            </div>

            <div className="product-detail-container">
                <div className="product-detail-image">
                    <img
                        src={
                            product.images?.[0]?.image_url ||
                            '/images/products/cpu.png'
                        }
                        alt={product.name}
                    />
                </div>

                <div className="product-detail-info">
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

                    <h1>{product.name}</h1>

                    <p className="product-detail-description">
                        {product.description || 'No description available.'}
                    </p>

                    <p className="product-detail-price">
                        {selectedVariant
                            ? formatPrice(selectedVariant.price)
                            : 'Unavailable'}
                    </p>

                    <div className="product-detail-variants">
                        <h3>Select Variant</h3>

                        {product.variants?.length > 0 ? (
                            product.variants.map((variant) => (
                                <label key={variant.id}>
                                    <input
                                        type="radio"
                                        name="product-variant"
                                        value={variant.id}
                                        checked={selectedVariantId === variant.id}
                                        onChange={() =>
                                            setSelectedVariantId(variant.id)
                                        }
                                    />

                                    <span>{variant.variant_name}</span>

                                    <span>
                                        {formatPrice(variant.price)}
                                    </span>
                                </label>
                            ))
                        ) : (
                            <p>No variants available.</p>
                        )}
                    </div>

                    <p className="product-detail-stock">
                        {selectedVariant?.is_active
                            ? 'Available'
                            : 'Out of Stock'}
                    </p>

                    <div className="product-detail-quantity">
                        <button
                            type="button"
                            onClick={() =>
                                setQuantity((prev) => Math.max(1, prev - 1))
                            }
                            disabled={quantity <= 1}
                        >
                            -
                        </button>

                        <span>{quantity}</span>

                        <button
                            type="button"
                            onClick={() =>
                                setQuantity((prev) => prev + 1)
                            }
                        >
                            +
                        </button>
                    </div>

                    <button
                        type="button"
                        className="product-detail-add-cart"
                        onClick={handleAddToCart}
                        disabled={!selectedVariant || !selectedVariant.is_active}
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
