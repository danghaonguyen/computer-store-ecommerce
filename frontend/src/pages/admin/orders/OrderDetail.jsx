
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Save } from 'lucide-react';
import toast from 'react-hot-toast';

import adminOrderService from '../../../services/admin/adminOrderService';
import './OrderDetail.css';

const statusLabels = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  PROCESSING: 'Đang xử lý',
  SHIPPED: 'Đang giao hàng',
  DELIVERED: 'Đã giao hàng',
};

const allowedTransitions = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PROCESSING',
  PROCESSING: 'SHIPPED',
  SHIPPED: 'DELIVERED',
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(value || 0));
};

const formatDate = (value) => {
  if (!value) return '—';

  return new Date(value).toLocaleString('vi-VN');
};

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === 'string') return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ');
  }

  return 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [history, setHistory] = useState([]);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadOrder = async () => {
    try {
      setLoading(true);

      const orderData = await adminOrderService.getOrderDetail(id);
      setOrder(orderData);

      try {
        const historyData = await adminOrderService.getOrderHistory(id);
        setHistory(Array.isArray(historyData) ? historyData : []);
      } catch (error) {
        setHistory([]);
        toast.error('Không thể tải lịch sử trạng thái đơn hàng.');
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const nextStatus = order
    ? allowedTransitions[order.status]
    : null;

  const handleUpdateStatus = async () => {
    if (!nextStatus) {
      toast.error('Đơn hàng không còn trạng thái tiếp theo.');
      return;
    }

    try {
      setSubmitting(true);

      await adminOrderService.updateOrderStatus(id, {
        status: nextStatus,
        note: note.trim() || null,
      });

      toast.success(
        `Đã cập nhật trạng thái: ${statusLabels[nextStatus]}`
      );

      setNote('');
      await loadOrder();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="order-detail-state">
        Đang tải thông tin đơn hàng...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-detail-state">
        <p>Không tìm thấy đơn hàng.</p>
        <Link to="/admin/orders">Quay lại danh sách</Link>
      </div>
    );
  }

  return (
    <div className="admin-order-detail-page">
      <div className="admin-page-heading order-detail-heading">
        <div>
          <h1>Chi tiết đơn hàng</h1>

          <p>
            Mã đơn hàng: <strong>{order.order_number}</strong>
          </p>
        </div>

        <div className="order-detail-heading-actions">
          <Link to="/admin/orders" className="order-detail-back">
            <ArrowLeft size={16} />
            Quay lại đơn hàng
          </Link>

          <button
            type="button"
            className="order-detail-refresh"
            onClick={loadOrder}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Làm mới
          </button>
        </div>
      </div>

      <div className="order-detail-layout">
        <div className="order-detail-main">
          <section className="order-detail-card">
            <div className="order-detail-card-heading">
              <h2>Thông tin đơn hàng</h2>

              <span
                className={`order-status-badge ${order.status?.toLowerCase()}`}
              >
                {statusLabels[order.status] || order.status}
              </span>
            </div>

            <div className="order-detail-info-grid">
              <div>
                <span>Mã đơn hàng</span>
                <strong>{order.order_number}</strong>
              </div>

              <div>
                <span>ID đơn hàng</span>
                <strong>{order.id}</strong>
              </div>

              <div>
                <span>ID khách hàng</span>
                <strong>{order.user_id}</strong>
              </div>

              <div>
                <span>Ngày đặt hàng</span>
                <strong>{formatDate(order.created_at)}</strong>
              </div>

              <div>
                <span>Cập nhật lần cuối</span>
                <strong>{formatDate(order.updated_at)}</strong>
              </div>
            </div>
          </section>

          <section className="order-detail-card">
            <h2>Thông tin người nhận</h2>

            <div className="order-detail-info-grid">
              <div>
                <span>Họ và tên</span>
                <strong>{order.recipient_name}</strong>
              </div>

              <div>
                <span>Số điện thoại</span>
                <strong>{order.recipient_phone}</strong>
              </div>

              <div className="order-address">
                <span>Địa chỉ giao hàng</span>
                <strong>
                  {[
                    order.shipping_address,
                    order.shipping_ward,
                    order.shipping_district,
                    order.shipping_province,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </strong>
              </div>

              <div className="order-address">
                <span>Ghi chú</span>
                <strong>{order.note || 'Không có ghi chú'}</strong>
              </div>
            </div>
          </section>

          <section className="order-detail-card">
            <h2>Sản phẩm trong đơn hàng</h2>

            {!order.items?.length ? (
              <div className="order-detail-empty">
                Đơn hàng không có sản phẩm.
              </div>
            ) : (
              <div className="order-items-wrapper">
                <table className="order-items-table">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>SKU</th>
                      <th>Đơn giá</th>
                      <th>Số lượng</th>
                      <th>Thành tiền</th>
                    </tr>
                  </thead>

                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.product_name}</strong>
                          {item.variant_name && (
                            <span className="order-item-variant">
                              {item.variant_name}
                            </span>
                          )}
                        </td>

                        <td>{item.sku}</td>

                        <td>{formatCurrency(item.unit_price)}</td>

                        <td>{item.quantity}</td>

                        <td className="order-item-subtotal">
                          {formatCurrency(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="order-detail-card order-history-card">
            <h2>Lịch sử trạng thái</h2>

            {history.length === 0 ? (
              <div className="order-detail-empty">
                Chưa có lịch sử trạng thái.
              </div>
            ) : (
              <div className="order-history-list">
                {history.map((item) => (
                  <div className="order-history-item" key={item.id}>
                    <div className="order-history-marker" />

                    <div className="order-history-content">
                      <strong>
                        {statusLabels[item.status] || item.status}
                      </strong>

                      <span>{formatDate(item.created_at)}</span>

                      <span>
                        Người cập nhật: {item.changed_by ?? 'Hệ thống'}
                      </span>

                      {item.note && <p>{item.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="order-detail-sidebar">
          <section className="order-detail-card">
            <h2>Tổng thanh toán</h2>

            <div className="order-price-row">
              <span>Tạm tính</span>
              <strong>{formatCurrency(order.subtotal)}</strong>
            </div>

            <div className="order-price-row">
              <span>Phí vận chuyển</span>
              <strong>{formatCurrency(order.shipping_fee)}</strong>
            </div>

            <div className="order-price-row">
              <span>Giảm giá</span>
              <strong className="order-discount">
                -{formatCurrency(order.discount_amount)}
              </strong>
            </div>

            <div className="order-price-total">
              <span>Tổng cộng</span>
              <strong>{formatCurrency(order.total_amount)}</strong>
            </div>
          </section>

          <section className="order-detail-card">
            <h2>Cập nhật trạng thái</h2>

            <div className="order-current-status">
              <span>Trạng thái hiện tại</span>

              <strong>
                {statusLabels[order.status] || order.status}
              </strong>
            </div>

            {nextStatus ? (
              <>
                <div className="order-next-status">
                  <span>Trạng thái tiếp theo</span>

                  <strong>
                    {statusLabels[nextStatus]}
                  </strong>
                </div>

                <div className="order-note-field">
                  <label htmlFor="status-note">
                    Ghi chú cập nhật
                  </label>

                  <textarea
                    id="status-note"
                    rows={4}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Nhập ghi chú (không bắt buộc)..."
                  />
                </div>

                <button
                  type="button"
                  className="order-update-button"
                  onClick={handleUpdateStatus}
                  disabled={submitting}
                >
                  <Save size={16} />

                  {submitting
                    ? 'Đang cập nhật...'
                    : 'Xác nhận cập nhật'}
                </button>
              </>
            ) : (
              <div className="order-completed-message">
                Đơn hàng đã hoàn tất. Không còn trạng thái tiếp theo.
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

export default OrderDetail;
