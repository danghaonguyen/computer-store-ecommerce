
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  PackageSearch,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

import orderService from '../../../services/customer/orderService';
import './OrderHistory.css';

const ORDERS_PER_PAGE = 2;

const orderStatuses = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'FAILED', label: 'Failed' },
];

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

function getPaginationPages(totalPages, currentPage) {
  if (totalPages <= 5) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  let startPage = Math.max(2, currentPage - 1);
  let endPage = Math.min(totalPages - 1, currentPage + 1);

  if (currentPage <= 3) {
    startPage = 2;
    endPage = 4;
  } else if (currentPage >= totalPages - 2) {
    startPage = totalPages - 3;
    endPage = totalPages - 1;
  }

  const pages = [1];

  if (startPage > 2) {
    pages.push('left-ellipsis');
  }

  for (let page = startPage; page <= endPage; page++) {
    pages.push(page);
  }

  if (endPage < totalPages - 1) {
    pages.push('right-ellipsis');
  }

  pages.push(totalPages);

  return pages;
}

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [productFilter, setProductFilter] = useState('');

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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, productFilter]);

  // Get unique product names from all orders
  const productOptions = [
    ...new Set(
      orders.flatMap((order) =>
        (order.items || [])
          .map((item) => item.product_name)
          .filter(Boolean)
      )
    ),
  ].sort((a, b) => a.localeCompare(b));

  // Filter orders by order number, status and purchased product
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.order_number
      ?.toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    const matchesStatus =
      !statusFilter || order.status === statusFilter;

    const matchesProduct =
      !productFilter ||
      order.items?.some(
        (item) => item.product_name === productFilter
      );

    return matchesSearch && matchesStatus && matchesProduct;
  });

  const totalPages = Math.ceil(
    filteredOrders.length / ORDERS_PER_PAGE
  );

  const startIndex = (currentPage - 1) * ORDERS_PER_PAGE;

  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + ORDERS_PER_PAGE
  );

  const paginationPages = getPaginationPages(
    totalPages,
    currentPage
  );

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setProductFilter('');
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

        {orders.length > 0 && (
          <div className="orders-toolbar">
            <div className="orders-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search by order number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="orders-filter">
              <SlidersHorizontal size={17} />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter orders by status"
              >
                <option value="">All Statuses</option>

                {orderStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="orders-filter orders-product-filter">
              <PackageSearch size={17} />

              <select
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                aria-label="Filter orders by purchased product"
              >
                <option value="">All Products</option>

                {productOptions.map((product) => (
                  <option key={product} value={product}>
                    {product}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="orders-empty">
            <h2>No orders yet</h2>
            <p>You haven't placed any orders.</p>

            <Link to="/products">Explore Products</Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="orders-empty orders-no-results">
            <h2>No matching orders</h2>
            <p>
              No orders match your search or selected filters.
            </p>

            <button type="button" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="orders-result-info">
              Showing {startIndex + 1} -{' '}
              {Math.min(
                startIndex + ORDERS_PER_PAGE,
                filteredOrders.length
              )}{' '}
              of {filteredOrders.length} orders
            </div>

            <div className="orders-list">
              {currentOrders.map((order) => (
                <div className="order-card" key={order.id}>
                  <div className="order-card-header">
                    <div>
                      <span className="order-label">
                        Order Number
                      </span>

                      <h3>{order.order_number}</h3>
                    </div>

                    <span
                      className={`order-status status-${order.status?.toLowerCase()}`}
                    >
                      {formatStatus(order.status)}
                    </span>
                  </div>

                  <div className="order-card-products">
                    <span className="order-products-label">
                      Products
                    </span>

                    <div className="order-products-list">
                      {order.items?.length > 0 ? (
                        order.items.map((item) => (
                          <div
                            className="order-product-item"
                            key={item.id}
                          >
                            <span className="order-product-name">
                              {item.product_name}
                            </span>

                            <span className="order-product-quantity">
                              x{item.quantity}
                            </span>
                          </div>
                        ))
                      ) : (
                        <span className="order-product-empty">
                          No product information available.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="order-card-info">
                    <div>
                      <span>Order Date</span>
                      <strong>
                        {formatDate(order.created_at)}
                      </strong>
                    </div>

                    <div>
                      <span>Total Amount</span>
                      <strong>
                        {formatPrice(order.total_amount)}
                      </strong>
                    </div>

                    <div>
                      <span>Products</span>
                      <strong>
                        {order.items?.length || 0} items
                      </strong>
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

                {paginationPages.map((page) => {
                  if (typeof page === 'string') {
                    return (
                      <span
                        className="pagination-ellipsis"
                        key={page}
                      >
                        ...
                      </span>
                    );
                  }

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
