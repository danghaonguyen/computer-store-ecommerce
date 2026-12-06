
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowRight,
  Trash2,
  Minus,
  Plus,
} from 'lucide-react';

import useCartStore from '../../../stores/cartStore';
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

  const items = cart?.items || [];

  const formatPrice = (price) =>
    `$${Number(price || 0).toFixed(2)}`;

  const totalQuantity = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const subtotal = items.reduce(
    (total, item) =>
      total +
      Number(item.product_variant?.price || 0) *
        Number(item.quantity || 0),
    0
  );

  if (isLoading && !cart) {
    return (
      <div className="cart-page">
        <div className="cart-loading">
          <div className="cart-spinner" />
          <p>Loading your cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Shopping Cart</span>
        </div>

        <div className="cart-heading">
          <div>
            <span className="cart-eyebrow">YOUR SHOPPING</span>
            <h1>Shopping Cart</h1>
            <p>
              Review your items and proceed to checkout when you're ready.
            </p>
          </div>

          <div className="cart-heading-count">
            <ShoppingBag size={19} />
            <span>
              {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        {!items.length ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={38} strokeWidth={1.5} />
            </div>

            <h2>Your cart is empty</h2>
            <p>
              Looks like you haven't added anything to your cart yet.
              Explore our products and find something you like.
            </p>

            <Link to="/products" className="cart-continue-button">
              Continue Shopping
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="cart-items-section">
              <div className="cart-section-heading">
                <h2>Cart Items</h2>
                <span>{items.length} products</span>
              </div>

              <div className="cart-items">
                {items.map((item) => {
                  const variant = item.product_variant;
                  const product = variant?.product;

                  const productImage =
                    product?.images?.find((image) => image.is_primary) ||
                    product?.images?.[0];

                  return (
                    <article className="cart-item" key={item.id}>
                      <div className="cart-item-main">
                        <div className="cart-item-image">
                          {productImage?.image_url ? (
                            <img
                              src={productImage.image_url}
                              alt={
                                productImage.alt_text ||
                                product?.name ||
                                variant?.variant_name ||
                                'Product'
                              }
                              onError={(event) => {
                                event.currentTarget.style.display = 'none';
                                event.currentTarget.nextElementSibling.style.display =
                                  'flex';
                              }}
                            />
                          ) : null}

                          <div
                            className="cart-item-image-placeholder"
                            style={{
                              display: productImage?.image_url
                                ? 'none'
                                : 'flex',
                            }}
                          >
                            <ShoppingBag
                              size={25}
                              strokeWidth={1.6}
                            />
                          </div>
                        </div>

                        <div className="cart-item-info">
                          <h3>
                            {variant?.variant_name || 'Product variant'}
                          </h3>

                          <p className="cart-item-sku">
                            SKU: {variant?.sku || 'N/A'}
                          </p>

                          <p className="cart-item-unit-price">
                            Unit price: {formatPrice(variant?.price)}
                          </p>
                        </div>
                      </div>

                      <div className="cart-item-actions">
                        <div className="cart-item-quantity">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartItem(item.id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateCartItem(item.id, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="cart-item-price">
                          {formatPrice(
                            Number(variant?.price || 0) * item.quantity
                          )}
                        </div>

                        <button
                          type="button"
                          className="cart-item-remove"
                          onClick={() => removeCartItem(item.id)}
                          aria-label="Remove item"
                          title="Remove item"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <Link to="/products" className="cart-back-to-shop">
                <ArrowRight size={16} />
                Continue shopping
              </Link>
            </section>

            <aside className="cart-summary">
              <div className="cart-summary-heading">
                <h2>Order Summary</h2>
                <span>{totalQuantity} items</span>
              </div>

              <div className="cart-summary-details">
                <div className="cart-summary-row">
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>

                <div className="cart-summary-row">
                  <span>Shipping</span>
                  <span className="cart-shipping-note">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              <div className="cart-summary-divider" />

              <div className="cart-summary-total">
                <span>Total</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <p className="cart-summary-note">
                Shipping fees and other charges, if applicable, will be
                calculated during checkout.
              </p>

              <Link to="/checkout" className="cart-checkout-button">
                Proceed to Checkout
                <ArrowRight size={18} />
              </Link>

              <div className="cart-secure-note">
                <span>🔒</span>
                Secure checkout
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
