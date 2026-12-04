
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import useCartStore from '../../stores/cartStore';
import orderService from '../../services/orderService';

import './Checkout.css';

const initialForm = {
  recipient_name: '',
  recipient_phone: '',
  shipping_province: '',
  shipping_district: '',
  shipping_ward: '',
  shipping_address: '',
  note: '',
  coupon_code: '',
};

function Checkout() {
  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const fetchCart = useCartStore((state) => state.fetchCart);

  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const items = cart?.items || [];

  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.product_variant.price) * item.quantity,
    0
  );

  const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getErrorMessage = (error) => {
    const detail = error.response?.data?.detail;

    if (Array.isArray(detail)) {
      return detail.map((item) => item.msg).join(', ');
    }

    if (typeof detail === 'string') {
      return detail;
    }

    return 'Unable to create your order. Please try again.';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (items.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    const payload = {
      ...formData,
      recipient_name: formData.recipient_name.trim(),
      recipient_phone: formData.recipient_phone.trim(),
      shipping_province: formData.shipping_province.trim(),
      shipping_district: formData.shipping_district.trim(),
      shipping_ward: formData.shipping_ward.trim(),
      shipping_address: formData.shipping_address.trim(),
      note: formData.note.trim() || null,
      coupon_code: formData.coupon_code.trim() || null,
    };

    try {
      setIsSubmitting(true);

      const createdOrder = await orderService.createOrder(payload);

      setOrder(createdOrder);
      toast.success('Order placed successfully!');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="checkout-page">
        <p>Loading checkout...</p>
      </div>
    );
  }

  if (order) {
    return (
      <div className="checkout-page">
        <div className="checkout-success">
          <h1>Order Placed Successfully!</h1>

          <p>Your order has been created.</p>

          <div className="checkout-success-info">
            <p>
              Order Number: <strong>{order.order_number}</strong>
            </p>

            <p>
              Status: <strong>{order.status}</strong>
            </p>

            <p>
              Total Amount:{' '}
              <strong>{formatPrice(order.total_amount)}</strong>
            </p>
          </div>

          <Link to="/products" className="checkout-submit-button">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>

        <Link to="/cart" className="checkout-back-link">
          Back to Cart
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/cart">Shopping Cart</Link>
        <span>/</span>
        <span>Checkout</span>
      </div>

      <h1>Checkout</h1>

      <form className="checkout-layout" onSubmit={handleSubmit}>
        <div className="checkout-form">
          <section className="checkout-section">
            <h2>Shipping Information</h2>

            <div className="checkout-field">
              <label htmlFor="recipient_name">Recipient Name *</label>
              <input
                id="recipient_name"
                name="recipient_name"
                type="text"
                value={formData.recipient_name}
                onChange={handleChange}
                minLength={1}
                maxLength={100}
                required
                placeholder="Enter recipient name"
              />
            </div>

            <div className="checkout-field">
              <label htmlFor="recipient_phone">Phone Number *</label>
              <input
                id="recipient_phone"
                name="recipient_phone"
                type="tel"
                value={formData.recipient_phone}
                onChange={handleChange}
                minLength={10}
                maxLength={15}
                required
                placeholder="Enter phone number"
              />
            </div>

            <div className="checkout-address-grid">
              <div className="checkout-field">
                <label htmlFor="shipping_province">
                  Province / City *
                </label>
                <input
                  id="shipping_province"
                  name="shipping_province"
                  type="text"
                  value={formData.shipping_province}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  placeholder="Province / City"
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="shipping_district">
                  District *
                </label>
                <input
                  id="shipping_district"
                  name="shipping_district"
                  type="text"
                  value={formData.shipping_district}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  placeholder="District"
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="shipping_ward">Ward *</label>
                <input
                  id="shipping_ward"
                  name="shipping_ward"
                  type="text"
                  value={formData.shipping_ward}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  placeholder="Ward"
                />
              </div>
            </div>

            <div className="checkout-field">
              <label htmlFor="shipping_address">
                Street Address *
              </label>
              <input
                id="shipping_address"
                name="shipping_address"
                type="text"
                value={formData.shipping_address}
                onChange={handleChange}
                maxLength={255}
                required
                placeholder="House number, street name..."
              />
            </div>

            <div className="checkout-field">
              <label htmlFor="note">Order Note</label>
              <textarea
                id="note"
                name="note"
                value={formData.note}
                onChange={handleChange}
                maxLength={255}
                rows={3}
                placeholder="Additional information (optional)"
              />
            </div>
          </section>

          <section className="checkout-section">
            <h2>Coupon</h2>

            <div className="checkout-field">
              <label htmlFor="coupon_code">Coupon Code</label>
              <input
                id="coupon_code"
                name="coupon_code"
                type="text"
                value={formData.coupon_code}
                onChange={handleChange}
                maxLength={50}
                placeholder="Enter coupon code (optional)"
              />
              <small>
                Coupon validity and discount will be checked when placing
                your order.
              </small>
            </div>
          </section>
        </div>

        <aside className="checkout-summary">
          <h2>Order Summary</h2>

          <div className="checkout-summary-items">
            {items.map((item) => (
              <div className="checkout-summary-item" key={item.id}>
                <div>
                  <h3>
                    {item.product_variant.variant_name || 'Product Variant'}
                  </h3>
                  <p>
                    SKU: {item.product_variant.sku}
                  </p>
                  <p>Quantity: {item.quantity}</p>
                </div>

                <span>
                  {formatPrice(
                    Number(item.product_variant.price) * item.quantity
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="checkout-summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="checkout-summary-row">
            <span>Shipping Fee</span>
            <span>Calculated by server</span>
          </div>

          <div className="checkout-summary-row">
            <span>Discount</span>
            <span>Calculated by server</span>
          </div>

          <div className="checkout-summary-divider" />

          <div className="checkout-summary-total">
            <span>Estimated Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <p className="checkout-summary-note">
            Final shipping fee, discount and total will be calculated by
            the server.
          </p>

          <button
            type="submit"
            className="checkout-submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Placing Order...' : 'Place Order'}
          </button>

          <Link to="/cart" className="checkout-back-link">
            Back to Cart
          </Link>
        </aside>
      </form>
    </div>
  );
}

export default Checkout;
