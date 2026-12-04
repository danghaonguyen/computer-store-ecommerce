import { toast } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart } from 'lucide-react';

import productService from '../../services/productService';
import useCartStore from '../../stores/cartStore';
import './ProductDetail.css';

function ProductDetail() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [selectedVariantId, setSelectedVariantId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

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

    const formatPrice = (price) =>
        `$${Number(price).toFixed(2)}`;

    const selectedVariant = product?.variants?.find(
        (variant) => variant.id === selectedVariantId
    );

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
                        className="product-detail-wishlist"
                        aria-label="Add to wishlist"
                    >
                        <Heart size={20} />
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
