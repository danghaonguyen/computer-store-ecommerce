
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import useCartStore from '../../stores/cartStore';
import './Cart.css';

function Cart() {
    const cart = useCartStore((state) => state.cart);
    const isLoading = useCartStore((state) => state.isLoading);
    const fetchCart = useCartStore((state) => state.fetchCart);

    const updateCartItem = useCartStore((state) => state.updateCartItem);
    const removeCartItem = useCartStore((state) => state.removeCartItem);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    const formatPrice = (price) =>
        `$${Number(price).toFixed(2)}`;

    const totalQuantity = cart?.items?.reduce(
        (total, item) => total + item.quantity,
        0
    ) || 0;

    const subtotal = cart?.items?.reduce(
        (total, item) =>
            total + Number(item.product_variant.price) * item.quantity,
        0
    ) || 0;

    return (
        <div className="cart-page">
            <div className="breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <span>Shopping Cart</span>
            </div>

            <h1>Shopping Cart</h1>

            {isLoading ? (
                <p>Loading cart...</p>
            ) : (
                <div className="cart-layout">
                    <div className="cart-items">
                        {!cart?.items?.length ? (
                            <p>Your cart is empty.</p>
                        ) : (
                            cart.items.map((item) => (
                                <div className="cart-item" key={item.id}>
                                    <div className="cart-item-info">
                                        <h3>{item.product_variant.variant_name}</h3>

                                        <p>
                                            SKU: {item.product_variant.sku}
                                        </p>

                                        <p>
                                            Price: {formatPrice(item.product_variant.price)}
                                        </p>

                                        <div className="cart-item-quantity">
                                            <button
                                                type="button"
                                                onClick={() => updateCartItem(item.id, item.quantity - 1)}
                                                disabled={item.quantity <= 1}
                                            >
                                                -
                                            </button>

                                            <span>{item.quantity}</span>

                                            <button
                                                type="button"
                                                onClick={() => updateCartItem(item.id, item.quantity + 1)}
                                            >
                                                +
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            className="cart-item-remove"
                                            onClick={() => removeCartItem(item.id)}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="cart-summary">
                        <h2>Order Summary</h2>

                        <div className="cart-summary-row">
                            <span>Items ({totalQuantity})</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>

                        <div className="cart-summary-row">
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>

                        <div className="cart-summary-divider"></div>

                        <div className="cart-summary-total">
                            <span>Total</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Cart;
