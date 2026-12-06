
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import useCartStore from '../../../stores/cartStore';
import orderService from '../../../services/customer/orderService';
import { validateCoupon } from '../../../services/customer/couponService';
import {
  createPayment,
  checkPaymentStatus,
} from '../../../services/customer/paymentService';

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
  const [orderError, setOrderError] = useState('');

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const [payment, setPayment] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [paymentError, setPaymentError] = useState('');
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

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
    `${Number(price).toLocaleString('vi-VN')} ₫`;

  const getErrorMessage = (error) => {
    const detail = error.response?.data?.detail;

    if (Array.isArray(detail)) {
      return detail.map((item) => item.msg).join(', ');
    }

    if (typeof detail === 'string') {
      return detail;
    }

    return 'Something went wrong. Please try again.';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'coupon_code') {
      setAppliedCoupon(null);
    }
  };

  const handleApplyCoupon = async () => {
    const code = formData.coupon_code.trim();

    if (!code) {
      toast.error('Please enter a coupon code.');
      return;
    }

    try {
      setIsValidatingCoupon(true);

      const result = await validateCoupon({
        code,
        subtotal,
      });

      setAppliedCoupon(result);
      toast.success('Coupon applied successfully!');
    } catch (error) {
      setAppliedCoupon(null);
      toast.error(getErrorMessage(error));
    } finally {
      setIsValidatingCoupon(false);
    }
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
      coupon_code: appliedCoupon?.code || null,
    };

    let createdOrder = null;

    try {
      setIsSubmitting(true);
      setOrderError('');
      setPaymentError('');

      createdOrder = await orderService.createOrder(payload);
      setOrder(createdOrder);

      const createdPayment = await createPayment(createdOrder.id);

      setPayment(createdPayment);
      setPaymentStatus(createdPayment.payment_status);

      toast.success('Order placed successfully!');
    } catch (error) {
      const message = getErrorMessage(error);

      if (createdOrder) {
        setPaymentError(message);
        toast.error(
          'Your order was created, but payment initialization failed.'
        );
      } else {
        setOrderError(message);
        toast.error(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayWithMoMo = () => {
    if (!payment?.payment_url || !payment?.transaction_id) {
      toast.error('MoMo payment information is not available.');
      return;
    }

    sessionStorage.setItem(
      'payment_transaction_id',
      String(payment.transaction_id)
    );

    window.location.href = payment.payment_url;
  };

  const handleCheckPayment = async () => {
    if (!payment?.transaction_id) return;

    try {
      setIsCheckingPayment(true);

      const result = await checkPaymentStatus(payment.transaction_id);

      setPaymentStatus(result.payment_status);

      if (result.payment_status === 'SUCCESS') {
        toast.success('Payment completed successfully!');
      } else if (result.payment_status === 'FAILED') {
        toast.error('Payment failed.');
      } else {
        toast('Payment is still pending.');
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsCheckingPayment(false);
    }
  };

  if (isLoading) {
    return (
      <div className="checkout-page">
        <div className="checkout-loading">
          <div className="checkout-spinner" />
          <p>Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (order) {
    return (
      <div className="checkout-page">
        <div className="checkout-success">
          <div
            className={`checkout-success-icon ${
              paymentStatus === 'SUCCESS' ? 'is-success' : ''
            }`}
          >
            {paymentStatus === 'SUCCESS' ? '✓' : '✓'}
          </div>

          <span className="checkout-eyebrow">
            {paymentStatus === 'SUCCESS'
              ? 'Payment completed'
              : 'Order confirmation'}
          </span>

          <h1>
            {paymentStatus === 'SUCCESS'
              ? 'Payment Successful!'
              : 'Order Created Successfully!'}
          </h1>

          <p className="checkout-success-description">
            {paymentStatus === 'SUCCESS'
              ? 'Thank you for your purchase. Your payment has been completed.'
              : 'Your order has been created. Please complete the payment to finish your purchase.'}
          </p>

          <div className="checkout-success-info">
            <div className="checkout-success-row">
              <span>Order Number</span>
              <strong>{order.order_number}</strong>
            </div>

            <div className="checkout-success-row">
              <span>Order Status</span>
              <strong>{order.status}</strong>
            </div>

            <div className="checkout-success-row">
              <span>Total Amount</span>
              <strong>{formatPrice(order.total_amount)}</strong>
            </div>

            {payment && (
              <>
                <div className="checkout-success-row">
                  <span>Payment Status</span>
                  <strong>{paymentStatus}</strong>
                </div>

                <div className="checkout-success-row">
                  <span>Transaction Code</span>
                  <strong>{payment.transaction_code}</strong>
                </div>
              </>
            )}
          </div>

          {paymentError && (
            <div className="checkout-payment-error">
              <strong>Payment initialization failed</strong>
              <p>{paymentError}</p>
            </div>
          )}

          {payment && paymentStatus !== 'SUCCESS' && (
            <div className="checkout-payment">
              <div className="checkout-payment-heading">
                <div>
                  <span className="checkout-eyebrow">Payment method</span>
                  <h2>MoMo Payment</h2>
                </div>
                <span className="checkout-momo-label">MoMo</span>
              </div>

              <div className="checkout-payment-amount">
                <span>Payment amount</span>
                <strong>{formatPrice(payment.amount)}</strong>
              </div>

              {paymentStatus === 'FAILED' ? (
                <p className="checkout-payment-message">
                  Your payment failed. Please review your order or contact
                  support.
                </p>
              ) : (
                <>
                  <p className="checkout-payment-message">
                    Continue to MoMo to complete your payment.
                  </p>

                  <div className="checkout-payment-actions">
                    <button
                      type="button"
                      className="checkout-submit-button"
                      onClick={handlePayWithMoMo}
                    >
                      Pay with MoMo
                    </button>

                    <button
                      type="button"
                      className="checkout-secondary-button"
                      onClick={handleCheckPayment}
                      disabled={isCheckingPayment}
                    >
                      {isCheckingPayment
                        ? 'Checking Payment...'
                        : 'Check Payment Status'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {paymentStatus === 'SUCCESS' && (
            <Link to="/products" className="checkout-submit-button">
              Continue Shopping
            </Link>
          )}

          {!payment && (
            <div className="checkout-payment-error">
              Your order has been created, but payment could not be initialized.
              Please contact support before attempting another payment.
            </div>
          )}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <div className="checkout-empty">
          <div className="checkout-empty-icon">🛒</div>
          <h1>Your cart is empty</h1>
          <p>Add some products to your cart before checking out.</p>

          <Link to="/products" className="checkout-submit-button">
            Browse Products
          </Link>

          <Link to="/cart" className="checkout-back-link">
            Back to Cart
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/cart">Shopping Cart</Link>
          <span>/</span>
          <span>Checkout</span>
        </div>

        <div className="checkout-heading">
          <div>
            <span className="checkout-eyebrow">Almost there</span>
            <h1>Checkout</h1>
            <p>Complete your information to place your order.</p>
          </div>

          <div className="checkout-secure-label">
            <span>✓</span>
            Secure checkout
          </div>
        </div>

        {orderError && (
          <div className="checkout-error">
            {orderError}
          </div>
        )}

        <form className="checkout-layout" onSubmit={handleSubmit}>
          <div className="checkout-form">
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-number">01</span>
                <div>
                  <h2>Shipping Information</h2>
                  <p>Where should we deliver your order?</p>
                </div>
              </div>

              <div className="checkout-fields-grid">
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
                  <label htmlFor="shipping_district">District *</label>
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

                <div className="checkout-field">
                  <label htmlFor="shipping_address">Street Address *</label>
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

                <div className="checkout-field checkout-field-full">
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
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-number">02</span>
                <div>
                  <h2>Discount Code</h2>
                  <p>Have a coupon? Apply it to your order.</p>
                </div>
              </div>

              <div className="checkout-coupon-input">
                <input
                  id="coupon_code"
                  name="coupon_code"
                  type="text"
                  value={formData.coupon_code}
                  onChange={handleChange}
                  maxLength={50}
                  placeholder="Enter coupon code"
                />

                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={
                    isValidatingCoupon || !formData.coupon_code.trim()
                  }
                >
                  {isValidatingCoupon ? 'Checking...' : 'Apply Coupon'}
                </button>
              </div>

              {appliedCoupon && (
                <div className="checkout-coupon-success">
                  <span>✓</span>
                  <div>
                    <strong>{appliedCoupon.code}</strong>
                    <p>Coupon applied successfully!</p>
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside className="checkout-summary">
            <div className="checkout-summary-heading">
              <div>
                <h2>Order Summary</h2>
                <p>{items.length} item(s) in your order</p>
              </div>
            </div>

            <div className="checkout-summary-items">
              {items.map((item) => (
                <div className="checkout-summary-item" key={item.id}>
                  <div className="checkout-summary-item-info">
                    <h3>
                      {item.product_variant.variant_name || 'Product Variant'}
                    </h3>
                    <p>SKU: {item.product_variant.sku}</p>
                    <span>Qty: {item.quantity}</span>
                  </div>

                  <strong>
                    {formatPrice(
                      Number(item.product_variant.price) * item.quantity
                    )}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-summary-calculation">
              <div className="checkout-summary-row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <div className="checkout-summary-row">
                <span>Shipping Fee</span>
                <strong className="checkout-summary-muted">
                  Calculated by server
                </strong>
              </div>

              <div className="checkout-summary-row">
                <span>Discount</span>
                <strong className="checkout-discount">
                  {appliedCoupon
                    ? `-${formatPrice(appliedCoupon.discount_amount)}`
                    : formatPrice(0)}
                </strong>
              </div>
            </div>

            <div className="checkout-summary-total">
              <span>Estimated Total</span>
              <strong>
                {formatPrice(
                  appliedCoupon
                    ? appliedCoupon.total_after_discount
                    : subtotal
                )}
              </strong>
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

            <div className="checkout-trust-note">
              <span>✓</span>
              Your order information is securely processed.
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
