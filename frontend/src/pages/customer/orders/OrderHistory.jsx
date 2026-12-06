
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

import orderService from '../../../services/customer/orderService';
import './OrderHistory.css';

const ORDERS_PER_PAGE = 2;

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
  const [currentPage, setCurrentPage] = useState(1);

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

  const totalPages = Math.ceil(orders.length / ORDERS_PER_PAGE);

  const startIndex = (currentPage - 1) * ORDERS_PER_PAGE;

  const currentOrders = orders.slice(
    startIndex,
    startIndex + ORDERS_PER_PAGE
  );

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
  };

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
          <>
            <div className="orders-list">
              {currentOrders.map((order) => (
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

            {totalPages > 1 && (
              <div className="orders-pagination">
                <button
                  type="button"
                  className="pagination-nav"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => {
                  const page = index + 1;

                  return (
                    <button
                      type="button"
                      key={page}
                      className={`pagination-number ${
                        currentPage === page ? 'active' : ''
                      }`}
                      onClick={() => handlePageChange(page)}
                      aria-current={
                        currentPage === page ? 'page' : undefined
                      }
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  type="button"
                  className="pagination-nav"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default OrderHistory;
