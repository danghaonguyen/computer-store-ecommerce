
import './ProductDetail.css';
import { Heart } from 'lucide-react';
import { useParams } from 'react-router-dom';

function ProductDetail() {


    const { id } = useParams();


    return (
        <div className="product-detail-page">
            <div className="breadcrumb">
                <span>Home</span>
                <span>/</span>
                <span>Products</span>
                <span>/</span>
                <span>Product Details</span>
            </div>

            <div className="product-detail-container">
                <div className="product-detail-image">
                    <img
                        src="/images/products/cpu.png"
                        alt="Intel Core i7"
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
                    <h1>Intel Core i7</h1>
                    <div className="product-detail-rating">
                        <span>★★★★★</span>
                        <span>4.8 / 5</span>
                        <span>(120 reviews)</span>
                    </div>

                    <p className="product-detail-price">$350</p>
                    <p className="product-detail-description">
                        High-performance processor designed for gaming, multitasking
                        and demanding applications.
                    </p>
                    <p className="product-detail-stock">
                        In Stock
                    </p>
                    <div className="product-detail-quantity">
                        <label htmlFor="quantity">Quantity:</label>
                        <input
                            type="number"
                            id="quantity"
                            min="1"
                            defaultValue="1"
                        />
                    </div>
                    <button
                        type="button"
                        className="product-detail-add-cart"
                    >
                        Add to Cart
                    </button>
                    <div className="product-detail-meta">
                        <p>Category: CPU</p>
                        <p>Brand: Intel</p>
                        <p>Product ID: #{id}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
