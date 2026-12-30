
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';

import orderService from '../../../services/customer/orderService';
import { createPayment, getPaymentCheckout } from '../../../services/customer/paymentService';
import { getOrderShipment } from '../../../services/customer/shipmentService';
import './OrderDetail.css';

function formatPrice(price) {
  return `${Number(price || 0).toLocaleString('vi-VN')}đ`;
}

function formatDate(date) {
  if (!date) return 'Chưa có thông tin';

  return new Date(date).toLocaleString('vi-VN');
}

function formatStatus(status) {
  if (!status) return 'Chưa xác định';

  const statusLabels = {
    // Order statuses
    PENDING: 'Chờ xử lý',
    PROCESSING: 'Đang xử lý',
    SHIPPED: 'Đang giao hàng',
    DELIVERED: 'Đã giao hàng',
    CANCELLED: 'Đã hủy',

    // Shipment statuses
    PICKED_UP: 'Đã lấy hàng',
    IN_TRANSIT: 'Đang vận chuyển',
    OUT_FOR_DELIVERY: 'Đang giao đến bạn',
    RETURNED: 'Đã hoàn hàng',
  };

  return statusLabels[status] ||
    status.replaceAll('_', ' ').toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
}

function OrderDetail() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [history, setHistory] = useState([]);
  const [shipment, setShipment] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const fetchOrderData = useCallback(async () => {
    setIsLoading(true);

    try {
      const orderData = await orderService.getOrderDetail(id);
      setOrder(orderData);

      const [historyResult, shipmentResult] = await Promise.allSettled([
        orderService.getOrderHistory(id),
        getOrderShipment(id),
      ]);

      if (historyResult.status === 'fulfilled') {
        setHistory(
          Array.isArray(historyResult.value) ? historyResult.value : []
        );
      } else {
        setHistory([]);
      }

      if (shipmentResult.status === 'fulfilled') {
        setShipment(shipmentResult.value);
      } else {
        setShipment(null);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể tải thông tin chi tiết đơn hàng.'
      );
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrderData();
  }, [fetchOrderData]);

  // Xác nhận và thực hiện hủy đơn hàng
  const confirmCancelOrder = async () => {
    setIsCancelling(true);

    try {
      await orderService.cancelOrder(id);

      toast.success('Hủy đơn hàng thành công!');

      await fetchOrderData();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể hủy đơn hàng này.'
      );
    } finally {
      setIsCancelling(false);
    }
  };

  // Hiển thị thông báo xác nhận trước khi hủy đơn hàng
  const handleCancelOrder = () => {
    toast(
      (t) => (
        <div style={{ width: '300px' }}>
          <strong style={{ display: 'block', marginBottom: '8px' }}>
            Xác nhận hủy đơn hàng?
          </strong>

          <p style={{ fontSize: '13px', marginBottom: '16px' }}>
            Bạn có chắc chắn muốn hủy đơn hàng này không?
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '8px',
            }}
          >
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              style={{
                padding: '8px 12px',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                background: '#ffffff',
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              Giữ đơn hàng
            </button>

            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id);
                confirmCancelOrder();
              }}
              style={{
                padding: '8px 12px',
                border: 'none',
                borderRadius: '6px',
                background: '#dc2626',
                color: '#ffffff',
                cursor: 'pointer',
              }}
            >
              Xác nhận hủy
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        position: 'top-center',
      }
    );
  };

  // Thanh toán lại đơn hàng
  const handlePayAgain = async () => {
    setIsPaying(true);

    try {
      const paymentData = await createPayment(order.id);

      sessionStorage.setItem(
        'payment_transaction_id',
        paymentData.transaction_id
      );

      window.location.href = paymentData.payment_url;
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể tạo yêu cầu thanh toán.'
      );
    } finally {
      setIsPaying(false);
    }
  };

  const handleContinuePayment = async () => {
    setIsPaying(true);

    try {
      const transaction = order.payment?.transactions?.find(
        (item) => item.transaction_status === 'PENDING'
      );

      if (!transaction) {
        toast.error('Không tìm thấy giao dịch đang chờ thanh toán.');
        return;
      }

      const paymentData = await getPaymentCheckout(transaction.id);

      sessionStorage.setItem('payment_transaction_id', transaction.id);
      window.location.href = paymentData.payment_url;
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Không thể mở lại trang thanh toán.'
      );
    } finally {
      setIsPaying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="order-detail-loading">
        Đang tải thông tin đơn hàng...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-detail-empty">
        <h2>Không tìm thấy đơn hàng</h2>
        <Link to="/orders">Quay lại danh sách đơn hàng</Link>
      </div>
    );
  }

  return (
    <div className="order-detail-page">
      <div className="order-detail-container">
        {/* Breadcrumb */}
        <div className="order-detail-breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to="/orders">Đơn hàng của tôi</Link>
          <span>/</span>
          <span>Chi tiết đơn hàng</span>
        </div>

        {/* Header */}
        <div className="order-detail-header">
          <div>
            <h1>Chi tiết đơn hàng</h1>
            <p>Mã đơn hàng: #{order.order_number}</p>
          </div>

          <span
            className={`order-status status-${order.status?.toLowerCase()}`}
          >
            {formatStatus(order.status)}
          </span>
        </div>

        {/* Products */}
        <section className="order-detail-section">
          <h2>Sản phẩm đã đặt</h2>

          <div className="order-items">
            {order.items?.map((item) => (
              <div className="order-item" key={item.id}>
                <div className="order-item-info">
                  <h3>{item.product_name}</h3>
                  <p>{item.variant_name}</p>
                  <span>Mã SKU: {item.sku}</span>
                  <span>Số lượng: {item.quantity}</span>
                </div>

                <div className="order-item-price">
                  <span>{formatPrice(item.unit_price)} / sản phẩm</span>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Shipping Information and Order Summary */}
        <div className="order-detail-grid">
          <section className="order-detail-section">
            <h2>Thông tin nhận hàng</h2>

            <div className="order-info-list">
              <p>
                <strong>Người nhận:</strong> {order.recipient_name}
              </p>

              <p>
                <strong>Số điện thoại:</strong> {order.recipient_phone}
              </p>

              <p>
                <strong>Tỉnh / Thành phố:</strong> {order.shipping_province}
              </p>

              <p>
                <strong>Quận / Huyện:</strong> {order.shipping_district}
              </p>

              <p>
                <strong>Phường / Xã:</strong> {order.shipping_ward}
              </p>

              <p>
                <strong>Địa chỉ:</strong> {order.shipping_address}
              </p>

              <p>
                <strong>Ghi chú:</strong> {order.note || 'Không có ghi chú'}
              </p>
            </div>
          </section>

          <section className="order-detail-section">
            <h2>Tổng quan đơn hàng</h2>

            <div className="order-summary-row">
              <span>Tạm tính</span>
              <strong>{formatPrice(order.subtotal)}</strong>
            </div>

            <div className="order-summary-row">
              <span>Phí vận chuyển</span>
              <strong>{formatPrice(order.shipping_fee)}</strong>
            </div>

            <div className="order-summary-row">
              <span>Giảm giá</span>
              <strong>-{formatPrice(order.discount_amount)}</strong>
            </div>

            <div className="order-summary-total">
              <span>Tổng thanh toán</span>
              <strong>{formatPrice(order.total_amount)}</strong>
            </div>

            <p className="order-created-date">
              Ngày đặt hàng: {formatDate(order.created_at)}
            </p>
          </section>
        </div>

        {/* Shipment Information */}
        <section className="order-detail-section">
          <h2>Thông tin vận chuyển</h2>

          {shipment ? (
            <div className="order-info-list shipment-info-grid">
              <p>
                <strong>Đơn vị vận chuyển:</strong>{' '}
                {shipment.shipping_provider || 'Chưa được phân công'}
              </p>

              <p>
                <strong>Mã vận đơn:</strong>{' '}
                {shipment.tracking_number || 'Chưa có thông tin'}
              </p>

              <p>
                <strong>Trạng thái vận chuyển:</strong>{' '}
                {formatStatus(shipment.shipping_status)}
              </p>

              <p>
                <strong>Phí vận chuyển:</strong>{' '}
                {formatPrice(shipment.shipping_fee)}
              </p>

              <p>
                <strong>Ngày gửi hàng:</strong>{' '}
                {formatDate(shipment.shipped_at)}
              </p>

              <p>
                <strong>Ngày giao hàng:</strong>{' '}
                {formatDate(shipment.delivered_at)}
              </p>

              <p>
                <strong>Ghi chú vận chuyển:</strong>{' '}
                {shipment.note || 'Không có ghi chú'}
              </p>

              <Link to={`/shipment/${shipment.id}`}>
                Xem chi tiết vận chuyển
              </Link>
            </div>
          ) : (
            <p className="order-no-shipment">
              Thông tin vận chuyển hiện chưa có.
            </p>
          )}
        </section>

        {/* Order Status History */}
        <section className="order-detail-section">
          <h2>Lịch sử trạng thái đơn hàng</h2>

          {history.length > 0 ? (
            <div className="order-history-list">
              {history.map((item) => (
                <div className="order-history-item" key={item.id}>
                  <div className="order-history-marker" />

                  <div>
                    <strong>{formatStatus(item.status)}</strong>
                    <p>{item.note || 'Trạng thái đơn hàng được cập nhật'}</p>
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="order-no-shipment">
              Chưa có lịch sử cập nhật trạng thái đơn hàng.
            </p>
          )}
        </section>

        {/* Actions */}
        <div className="order-detail-actions">
          <Link to="/orders" className="order-back-button">
            Quay lại đơn hàng
          </Link>

          {order.status === 'PENDING' &&
            order.payment?.payment_status === 'FAILED' && (
              <button
                type="button"
                className="order-pay-button"
                onClick={handlePayAgain}
                disabled={isPaying}
              >
                {isPaying ? 'Đang xử lý...' : 'Thanh toán lại'}
              </button>
            )}

          {order.status === 'PENDING' &&
            order.payment?.transactions?.some(
              (item) => item.transaction_status === 'PENDING'
            ) && (
              <button
                type="button"
                className="order-pay-button"
                onClick={handleContinuePayment}
                disabled={isPaying}
              >
                {isPaying ? 'Đang xử lý...' : 'Tiếp tục thanh toán'}
              </button>
            )}

          {order.status === 'PENDING' &&
            order.payment?.payment_status === 'FAILED' && (
              <button
                type="button"
                className="order-cancel-button"
                onClick={handleCancelOrder}
                disabled={isCancelling}
              >
                {isCancelling ? 'Đang hủy...' : 'Hủy đơn hàng'}
              </button>
            )}
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
