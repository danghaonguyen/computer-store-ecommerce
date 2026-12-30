import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import useCartStore from '../../../stores/cartStore';
import orderService from '../../../services/customer/orderService';
import { validateCoupon } from '../../../services/customer/couponService';
import {
  createPayment,
  getPaymentCheckout,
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

  const [searchParams, setSearchParams] = useSearchParams();

  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [order, setOrder] = useState(null);
  const [orderError, setOrderError] = useState('');
  const [isRestoringOrder, setIsRestoringOrder] = useState(true);

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const [payment, setPayment] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [paymentError, setPaymentError] = useState('');
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

  // Load Cart.
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Restore previously created Order.
  useEffect(() => {
    const restoreOrder = async () => {
      // Start a new Checkout from Cart.
      if (searchParams.get('new') === 'true') {
        // Clear previous checkout session.
        sessionStorage.removeItem('checkout_order_id');
        sessionStorage.removeItem('checkout_idempotency_key');

        setIsRestoringOrder(false);
        setSearchParams({}, { replace: true });

        return;
      }

      const orderId = sessionStorage.getItem('checkout_order_id');

      if (!orderId) {
        setIsRestoringOrder(false);
        return;
      }

      try {
        const existingOrder = await orderService.getOrderDetail(orderId);

        setOrder(existingOrder);

        // Restore Payment information.
        if (existingOrder.payment) {
          const existingPayment = existingOrder.payment;
          const transactions = existingPayment.transactions || [];

          // Get the latest transaction.
          const existingTransaction = [...transactions].sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
          )[0];

          let paymentUrl = null;

          // Restore ZaloPay payment URL if transaction is pending.
          if (
            existingTransaction &&
            existingTransaction.transaction_status === 'PENDING'
          ) {
            try {
              const checkoutData = await getPaymentCheckout(
                existingTransaction.id
              );

              paymentUrl = checkoutData.payment_url;
            } catch (error) {
              console.error('Cannot restore payment URL:', error);
            }
          }

          setPayment({
            payment_id: existingPayment.id,
            transaction_id: existingTransaction?.id ?? null,
            transaction_code: existingTransaction?.transaction_code ?? null,
            payment_status: existingPayment.payment_status,
            amount: existingPayment.amount,
            payment_url: paymentUrl,
          });

          setPaymentStatus(existingPayment.payment_status);
        }
      } catch (error) {
        console.error('Cannot restore checkout order:', error);

        setOrderError(
          'Không thể tải thông tin đơn hàng. Vui lòng thử lại.'
        );
      } finally {
        setIsRestoringOrder(false);
      }
    };

    restoreOrder();
  }, [searchParams, setSearchParams]);

  const items = cart?.items || [];

  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.product_variant.price) * item.quantity,
    0
  );

  const formatPrice = (price) => {
    if (price === null || price === undefined) {
      return 'Chưa cập nhật';
    }

    return `${Number(price).toLocaleString('vi-VN')} đ`;
  };

  const getErrorMessage = (error) => {
    const detail = error.response?.data?.detail;

    if (Array.isArray(detail)) {
      return detail.map((item) => item.msg).join(', ');
    }

    if (typeof detail === 'string') {
      return detail;
    }

    return 'Đã xảy ra lỗi. Vui lòng thử lại.';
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
      toast.error('Vui lòng nhập mã giảm giá.');
      return;
    }

    try {
      setIsValidatingCoupon(true);

      const result = await validateCoupon({
        code,
        subtotal,
      });

      setAppliedCoupon(result);

      toast.success('Áp dụng mã giảm giá thành công!');
    } catch (error) {
      setAppliedCoupon(null);
      toast.error(getErrorMessage(error));
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting || order || isRestoringOrder) return;

    if (items.length === 0) {
      toast.error('Giỏ hàng của bạn đang trống.');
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

    try {
      setIsSubmitting(true);
      setOrderError('');
      setPaymentError('');

      // 1. Get or create Idempotency Key.
      let idempotencyKey = sessionStorage.getItem(
        'checkout_idempotency_key'
      );

      if (!idempotencyKey) {
        idempotencyKey = crypto.randomUUID();

        sessionStorage.setItem(
          'checkout_idempotency_key',
          idempotencyKey
        );
      }

      // 2. Create Order.
      const createdOrder = await orderService.createOrder(
        payload,
        idempotencyKey
      );

      // 3. Save Order ID for page reload recovery.
      sessionStorage.setItem(
        'checkout_order_id',
        String(createdOrder.id)
      );

      // 4. Remove Idempotency Key after successful Order creation.
      sessionStorage.removeItem('checkout_idempotency_key');

      // 5. Display Order confirmation.
      setOrder(createdOrder);

      // 6. Create Payment.
      try {
        const createdPayment = await createPayment(createdOrder.id);

        setPayment(createdPayment);
        setPaymentStatus(createdPayment.payment_status);

        toast.success('Đặt hàng thành công!');
      } catch (error) {
        const message = getErrorMessage(error);

        setPaymentError(message);

        toast.error(
          'Đơn hàng đã được tạo nhưng không thể khởi tạo thanh toán.'
        );
      }
    } catch (error) {
      const message = getErrorMessage(error);

      setOrderError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayWithZaloPay = () => {
    if (!payment?.payment_url || !payment?.transaction_id) {
      toast.error(
        'Không tìm thấy đường dẫn thanh toán ZaloPay.'
      );
      return;
    }

    sessionStorage.setItem(
      'payment_transaction_id',
      String(payment.transaction_id)
    );

    window.location.href = payment.payment_url;
  };

  const handleCheckPayment = async () => {
    if (!payment?.transaction_id) {
      toast.error('Không tìm thấy mã giao dịch.');
      return;
    }

    try {
      setIsCheckingPayment(true);

      const result = await checkPaymentStatus(
        payment.transaction_id
      );

      setPaymentStatus(result.payment_status);

      setPayment((prev) => ({
        ...prev,
        payment_status: result.payment_status,
      }));

      if (result.payment_status === 'SUCCESS') {
        sessionStorage.removeItem('payment_transaction_id');
        sessionStorage.removeItem('checkout_order_id');
        sessionStorage.removeItem('checkout_idempotency_key');

        toast.success('Thanh toán thành công!');
      } else if (result.payment_status === 'FAILED') {
        toast.error('Thanh toán thất bại.');
      } else {
        toast('Giao dịch vẫn đang được xử lý.');
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsCheckingPayment(false);
    }
  };

  // Wait for Order restoration and Cart loading.
  if (isLoading || isRestoringOrder) {
    return (
      <div className="checkout-page">
        <div className="checkout-loading">
          <div className="checkout-spinner" />
          <p>Đang tải thông tin thanh toán...</p>
        </div>
      </div>
    );
  }

  // Display restored or newly created Order.
  if (order) {
    return (
      <div className="checkout-page">
        <div className="checkout-success">
          <div
            className={`checkout-success-icon ${paymentStatus === 'SUCCESS' ? 'is-success' : ''
              }`}
          >
            ✓
          </div>

          <span className="checkout-eyebrow">
            {paymentStatus === 'SUCCESS'
              ? 'Thanh toán hoàn tất'
              : 'Xác nhận đơn hàng'}
          </span>

          <h1>
            {paymentStatus === 'SUCCESS'
              ? 'Thanh toán thành công!'
              : 'Tạo đơn hàng thành công!'}
          </h1>

          <p className="checkout-success-description">
            {paymentStatus === 'SUCCESS'
              ? 'Cảm ơn bạn đã mua hàng. Thanh toán của bạn đã được hoàn tất.'
              : 'Đơn hàng của bạn đã được tạo. Vui lòng hoàn tất thanh toán để hoàn thành quá trình mua hàng.'}
          </p>

          <div className="checkout-success-info">
            <div className="checkout-success-row">
              <span>Mã đơn hàng</span>
              <strong>{order.order_number}</strong>
            </div>

            <div className="checkout-success-row">
              <span>Trạng thái đơn hàng</span>
              <strong>
                {order.status === 'PENDING'
                  ? 'Chờ thanh toán'
                  : order.status}
              </strong>
            </div>

            <div className="checkout-success-row">
              <span>Tổng tiền</span>
              <strong>{formatPrice(order.total_amount)}</strong>
            </div>

            {payment && (
              <>
                <div className="checkout-success-row">
                  <span>Trạng thái thanh toán</span>
                  <strong>{paymentStatus}</strong>
                </div>

                <div className="checkout-success-row">
                  <span>Mã giao dịch</span>
                  <strong>
                    {payment.transaction_code || 'Chưa có'}
                  </strong>
                </div>
              </>
            )}
          </div>

          {paymentError && (
            <div className="checkout-payment-error">
              <strong>Khởi tạo thanh toán thất bại</strong>
              <p>{paymentError}</p>
            </div>
          )}

          {payment && paymentStatus !== 'SUCCESS' && (
            <div className="checkout-payment">
              <div className="checkout-payment-heading">
                <div>
                  <span className="checkout-eyebrow">
                    Phương thức thanh toán
                  </span>
                  <h2>Thanh toán qua ZaloPay</h2>
                </div>

                <span className="checkout-zalopay-label">
                  ZaloPay
                </span>
              </div>

              <div className="checkout-payment-amount">
                <span>Số tiền thanh toán</span>
                <strong>{formatPrice(payment.amount)}</strong>
              </div>

              {paymentStatus === 'FAILED' ? (
                <p className="checkout-payment-message">
                  Thanh toán thất bại. Vui lòng kiểm tra lại đơn hàng
                  hoặc liên hệ bộ phận hỗ trợ.
                </p>
              ) : (
                <>
                  <p className="checkout-payment-message">
                    {payment.payment_url
                      ? 'Tiếp tục đến ZaloPay để hoàn tất thanh toán.'
                      : 'Đơn hàng đã có thông tin thanh toán. Bạn có thể kiểm tra trạng thái giao dịch bên dưới.'}
                  </p>

                  <div className="checkout-payment-actions">
                    {payment.payment_url && (
                      <button
                        type="button"
                        className="checkout-submit-button"
                        onClick={handlePayWithZaloPay}
                      >
                        Thanh toán bằng ZaloPay
                      </button>
                    )}

                    {payment.transaction_id && (
                      <button
                        type="button"
                        className="checkout-secondary-button"
                        onClick={handleCheckPayment}
                        disabled={isCheckingPayment}
                      >
                        {isCheckingPayment
                          ? 'Đang kiểm tra thanh toán...'
                          : 'Kiểm tra trạng thái thanh toán'}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {paymentStatus === 'SUCCESS' && (
            <Link to="/products" className="checkout-submit-button">
              Tiếp tục mua sắm
            </Link>
          )}

          {!payment && (
            <div className="checkout-payment-error">
              <strong>Đơn hàng đã được tạo thành công!</strong>
              <p>Mã đơn hàng: {order.order_number}</p>
              <p>
                Đơn hàng đang chờ thanh toán. Vui lòng thử lại sau
                hoặc liên hệ hỗ trợ.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

   if (orderError) {
    const isUnpaidOrderError =
      orderError === 'You already have an unpaid order.';

    return (
      <div className="checkout-page">
        <div className="checkout-error">
          {isUnpaidOrderError ? (
            <>
              <div className="checkout-error-icon">!</div>

              <span className="checkout-eyebrow">
                Không thể tạo đơn hàng mới
              </span>

              <h1>Bạn đang có đơn hàng chưa thanh toán</h1>

              <p>
                Bạn hiện có một đơn hàng đang chờ xử lý thanh toán.
                Vui lòng kiểm tra lịch sử đơn hàng để tiếp tục thanh toán
                hoặc hủy đơn hàng trước khi đặt đơn mới.
              </p>

              <div className="checkout-error-actions">
                <Link
                  to="/orders"
                  className="checkout-submit-button"
                >
                  Xem lịch sử đơn hàng
                </Link>

                <Link
                  to="/products"
                  className="checkout-back-link"
                >
                  Tiếp tục mua sắm
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="checkout-error-icon">!</div>

              <h1>Không thể tạo đơn hàng</h1>

              <p>{orderError}</p>

              <div className="checkout-error-actions">
                <Link
                  to="/cart"
                  className="checkout-submit-button"
                >
                  Quay lại giỏ hàng
                </Link>
              </div>
            </>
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
          <h1>Giỏ hàng đang trống</h1>
          <p>
            Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.
          </p>

          <Link to="/products" className="checkout-submit-button">
            Khám phá sản phẩm
          </Link>

          <Link to="/cart" className="checkout-back-link">
            Quay lại giỏ hàng
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to="/cart">Giỏ hàng</Link>
          <span>/</span>
          <span>Thanh toán</span>
        </div>

        <div className="checkout-heading">
          <div>
            <span className="checkout-eyebrow">Sắp hoàn tất</span>
            <h1>Thanh toán</h1>
            <p>Vui lòng điền đầy đủ thông tin để đặt hàng.</p>
          </div>
        </div>

        <form className="checkout-layout" onSubmit={handleSubmit}>
          <div className="checkout-form">
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-number">01</span>
                <div>
                  <h2>Thông tin giao hàng</h2>
                  <p>Đơn hàng sẽ được giao đến địa chỉ nào?</p>
                </div>
              </div>

              <div className="checkout-fields-grid">
                <div className="checkout-field">
                  <label htmlFor="recipient_name">
                    Họ và tên người nhận *
                  </label>
                  <input
                    id="recipient_name"
                    name="recipient_name"
                    type="text"
                    value={formData.recipient_name}
                    onChange={handleChange}
                    minLength={1}
                    maxLength={100}
                    required
                    placeholder="Nhập họ và tên người nhận"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="recipient_phone">
                    Số điện thoại *
                  </label>
                  <input
                    id="recipient_phone"
                    name="recipient_phone"
                    type="tel"
                    value={formData.recipient_phone}
                    onChange={handleChange}
                    minLength={10}
                    maxLength={15}
                    required
                    placeholder="Nhập số điện thoại"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="shipping_province">
                    Tỉnh / Thành phố *
                  </label>
                  <input
                    id="shipping_province"
                    name="shipping_province"
                    type="text"
                    value={formData.shipping_province}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    placeholder="Nhập tỉnh / thành phố"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="shipping_district">
                    Quận / Huyện *
                  </label>
                  <input
                    id="shipping_district"
                    name="shipping_district"
                    type="text"
                    value={formData.shipping_district}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    placeholder="Nhập quận / huyện"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="shipping_ward">
                    Phường / Xã *
                  </label>
                  <input
                    id="shipping_ward"
                    name="shipping_ward"
                    type="text"
                    value={formData.shipping_ward}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    placeholder="Nhập phường / xã"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="shipping_address">
                    Địa chỉ cụ thể *
                  </label>
                  <input
                    id="shipping_address"
                    name="shipping_address"
                    type="text"
                    value={formData.shipping_address}
                    onChange={handleChange}
                    maxLength={255}
                    required
                    placeholder="Số nhà, tên đường..."
                  />
                </div>

                <div className="checkout-field checkout-field-full">
                  <label htmlFor="note">Ghi chú đơn hàng</label>
                  <textarea
                    id="note"
                    name="note"
                    value={formData.note}
                    onChange={handleChange}
                    maxLength={255}
                    rows={3}
                    placeholder="Thông tin bổ sung (không bắt buộc)"
                  />
                </div>
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-number">02</span>
                <div>
                  <h2>Mã giảm giá</h2>
                  <p>
                    Bạn có mã giảm giá? Hãy áp dụng cho đơn hàng.
                  </p>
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
                  placeholder="Nhập mã giảm giá"
                />

                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={
                    isValidatingCoupon ||
                    !formData.coupon_code.trim()
                  }
                >
                  {isValidatingCoupon
                    ? 'Đang kiểm tra...'
                    : 'Áp dụng mã'}
                </button>
              </div>

              {appliedCoupon && (
                <div className="checkout-coupon-success">
                  <span>✓</span>
                  <div>
                    <strong>{appliedCoupon.code}</strong>
                    <p>Áp dụng mã giảm giá thành công!</p>
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside className="checkout-summary">
            <div className="checkout-summary-heading">
              <div>
                <h2>Tóm tắt đơn hàng</h2>
                <p>{items.length} sản phẩm trong đơn hàng</p>
              </div>
            </div>

            <div className="checkout-summary-items">
              {items.map((item) => (
                <div className="checkout-summary-item" key={item.id}>
                  <div className="checkout-summary-item-info">
                    <h3>
                      {item.product_variant.variant_name ||
                        'Phiên bản sản phẩm'}
                    </h3>
                    <p>Mã SKU: {item.product_variant.sku}</p>
                    <span>Số lượng: {item.quantity}</span>
                  </div>

                  <strong>
                    {formatPrice(
                      Number(item.product_variant.price) *
                      item.quantity
                    )}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-summary-calculation">
              <div className="checkout-summary-row">
                <span>Tạm tính</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <div className="checkout-summary-row">
                <span>Phí vận chuyển</span>
                <strong className="checkout-summary-muted">
                  Do hệ thống tính toán
                </strong>
              </div>

              <div className="checkout-summary-row">
                <span>Giảm giá</span>
                <strong className="checkout-discount">
                  {appliedCoupon
                    ? `-${formatPrice(appliedCoupon.discount_amount)}`
                    : formatPrice(0)}
                </strong>
              </div>
            </div>

            <div className="checkout-summary-total">
              <span>Tổng tiền dự kiến</span>
              <strong>
                {formatPrice(
                  appliedCoupon
                    ? appliedCoupon.total_after_discount
                    : subtotal
                )}
              </strong>
            </div>

            <p className="checkout-summary-note">
              Phí vận chuyển, mức giảm giá và tổng tiền cuối cùng
              sẽ được hệ thống tính toán.
            </p>

            <button
              type="submit"
              className="checkout-submit-button"
              disabled={isSubmitting || isRestoringOrder}
            >
              {isSubmitting
                ? 'Đang tạo đơn hàng...'
                : 'Đặt hàng'}
            </button>

            <Link to="/cart" className="checkout-back-link">
              Quay lại giỏ hàng
            </Link>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
