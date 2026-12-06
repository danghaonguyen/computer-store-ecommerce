
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';

import orderService from '../../../services/customer/orderService';
import { createPayment } from '../../../services/customer/paymentService';
import { getOrderShipment } from '../../../services/customer/shipmentService';
import './OrderDetail.css';

function formatPrice(price) {
  return `$${Number(price || 0).toFixed(2)}`;
}

function formatDate(date) {
  if (!date) return 'Not available';

  return new Date(date).toLocaleString('vi-VN');
}

function formatStatus(status) {
  return status
    ?.replaceAll('_', ' ')
    .toLowerCase()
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
        setHistory(historyResult.value);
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
        error.response?.data?.detail || 'Unable to load order details.'
      );
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrderData();
  }, [fetchOrderData]);

  const handleCancelOrder = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    );

    if (!confirmed) return;

    setIsCancelling(true);

    try {
      await orderService.cancelOrder(id);
      toast.success('Order cancelled successfully.');
      await fetchOrderData();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Unable to cancel this order.'
      );
    } finally {
      setIsCancelling(false);
    }
  };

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
        error.response?.data?.detail || 'Unable to create payment.'
      );
    } finally {
      setIsPaying(false);
    }
  };

  if (isLoading) {
    return <div className="order-detail-loading">Loading order...</div>;
  }

  if (!order) {
    return (
      <div className="order-detail-empty">
        <h2>Order not found</h2>
        <Link to="/orders">Back to My Orders</Link>
      </div>
    );
  }

  return (
    <div className="order-detail-page">
      <div className="order-detail-container">
        <div className="order-detail-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/orders">My Orders</Link>
          <span>/</span>
          <span>Order Details</span>
        </div>

        <div className="order-detail-header">
          <div>
            <h1>Order Details</h1>
            <p>Order #{order.order_number}</p>
          </div>

          <span
            className={`order-status status-${order.status?.toLowerCase()}`}
          >
            {formatStatus(order.status)}
          </span>
        </div>

        <section className="order-detail-section">
          <h2>Products</h2>

          <div className="order-items">
            {order.items?.map((item) => (
              <div className="order-item" key={item.id}>
                <div className="order-item-info">
                  <h3>{item.product_name}</h3>
                  <p>{item.variant_name}</p>
                  <span>SKU: {item.sku}</span>
                  <span>Quantity: {item.quantity}</span>
                </div>

                <div className="order-item-price">
                  <span>{formatPrice(item.unit_price)} / item</span>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="order-detail-grid">
          <section className="order-detail-section">
            <h2>Shipping Information</h2>

            <div className="order-info-list">
              <p><strong>Recipient:</strong> {order.recipient_name}</p>
              <p><strong>Phone:</strong> {order.recipient_phone}</p>
              <p>
                <strong>Province:</strong> {order.shipping_province}
              </p>
              <p>
                <strong>District:</strong> {order.shipping_district}
              </p>
              <p><strong>Ward:</strong> {order.shipping_ward}</p>
              <p>
                <strong>Address:</strong> {order.shipping_address}
              </p>
              <p><strong>Note:</strong> {order.note || 'No note'}</p>
            </div>
          </section>

          <section className="order-detail-section">
            <h2>Order Summary</h2>

            <div className="order-summary-row">
              <span>Subtotal</span>
              <strong>{formatPrice(order.subtotal)}</strong>
            </div>

            <div className="order-summary-row">
              <span>Shipping Fee</span>
              <strong>{formatPrice(order.shipping_fee)}</strong>
            </div>

            <div className="order-summary-row">
              <span>Discount</span>
              <strong>-{formatPrice(order.discount_amount)}</strong>
            </div>

            <div className="order-summary-total">
              <span>Total</span>
              <strong>{formatPrice(order.total_amount)}</strong>
            </div>

            <p className="order-created-date">
              Created: {formatDate(order.created_at)}
            </p>
          </section>
        </div>

        <section className="order-detail-section">
          <h2>Shipment Information</h2>

          {shipment ? (
            <div className="order-info-list shipment-info-grid">
              <p>
                <strong>Shipping Provider:</strong>{' '}
                {shipment.shipping_provider || 'Not assigned'}
              </p>

              <p>
                <strong>Tracking Number:</strong>{' '}
                {shipment.tracking_number || 'Not available'}
              </p>

              <p>
                <strong>Shipping Status:</strong>{' '}
                {formatStatus(shipment.shipping_status)}
              </p>

              <p>
                <strong>Shipping Fee:</strong>{' '}
                {formatPrice(shipment.shipping_fee)}
              </p>

              <p>
                <strong>Shipped At:</strong>{' '}
                {formatDate(shipment.shipped_at)}
              </p>

              <p>
                <strong>Delivered At:</strong>{' '}
                {formatDate(shipment.delivered_at)}
              </p>

              <p>
                <strong>Shipment Note:</strong>{' '}
                {shipment.note || 'No note'}
              </p>

              <Link to={`/shipment/${shipment.id}`}>
                View Shipment Details
              </Link>
            </div>
          ) : (
            <p className="order-no-shipment">
              Shipment information is not available yet.
            </p>
          )}
        </section>

        <section className="order-detail-section">
          <h2>Order Status History</h2>

          {history.length > 0 ? (
            <div className="order-history-list">
              {[...history].reverse().map((item) => (
                <div className="order-history-item" key={item.id}>
                  <div className="order-history-marker" />

                  <div>
                    <strong>{formatStatus(item.status)}</strong>
                    <p>{item.note || 'Status updated'}</p>
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="order-no-shipment">
              No status history available.
            </p>
          )}
        </section>

        <div className="order-detail-actions">
          <Link to="/orders" className="order-back-button">
            Back to My Orders
          </Link>

          {order.status === 'PENDING' &&
            order.payment?.payment_status === 'FAILED' && (
              <button
                type="button"
                className="order-pay-button"
                onClick={handlePayAgain}
                disabled={isPaying}
              >
                {isPaying ? 'Processing...' : 'Pay Again'}
              </button>
            )}

          {order.status === 'PENDING' && (
            <button
              type="button"
              className="order-cancel-button"
              onClick={handleCancelOrder}
              disabled={isCancelling}
            >
              {isCancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
