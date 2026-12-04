
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

import orderService from '../../services/orderService';
import './OrderHistory.css';

function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

function formatDate(date) {
  return new Date(date).toLocaleString('vi-VN');
}

function formatStatus(status) {
  return status
    ?.replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await orderService.getOrders();
        setOrders(data);
      } catch (error) {
        toast.error(
          error.response?.data?.detail || 'Unable to load orders.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (isLoading) {
    return <div className="orders-loading">Loading orders...</div>;
  }

  return (
    <div className="orders-page">
      <div className="orders-container">
        <div className="orders-header">
          <div>
            <h1>My Orders</h1>
            <p>View and manage your orders.</p>
          </div>

          <Link to="/products" className="orders-shopping-button">
            Continue Shopping
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <h2>No orders yet</h2>
            <p>You haven't placed any orders.</p>
            <Link to="/products">Explore Products</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div className="order-card" key={order.id}>
                <div className="order-card-header">
                  <div>
                    <span className="order-label">Order Number</span>
                    <h3>{order.order_number}</h3>
                  </div>

                  <span
                    className={`order-status status-${order.status?.toLowerCase()}`}
                  >
                    {formatStatus(order.status)}
                  </span>
                </div>

                <div className="order-card-info">
                  <div>
                    <span>Order Date</span>
                    <strong>{formatDate(order.created_at)}</strong>
                  </div>

                  <div>
                    <span>Total Amount</span>
                    <strong>{formatPrice(order.total_amount)}</strong>
                  </div>

                  <div>
                    <span>Products</span>
                    <strong>{order.items?.length || 0} items</strong>
                  </div>
                </div>

                <div className="order-card-footer">
                  <Link to={`/orders/${order.id}`}>
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderHistory;
