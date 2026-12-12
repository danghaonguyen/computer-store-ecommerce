
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, Package, Truck, MapPin, User, Phone, Calendar, Hash } from 'lucide-react';

import { getShipmentById } from '../../../services/customer/shipmentService';
import './ShipmentDetail.css';

const shippingStatusLabels = {
    PENDING: 'Chờ xử lý',
    PREPARING: 'Đang chuẩn bị',
    SHIPPED: 'Đã gửi hàng',
    IN_TRANSIT: 'Đang vận chuyển',
    DELIVERED: 'Đã giao hàng',
    FAILED: 'Giao hàng thất bại',
    RETURNED: 'Đã hoàn hàng'
};

const orderStatusLabels = {
    PENDING: 'Chờ xác nhận',
    PROCESSING: 'Đang xử lý',
    CONFIRMED: 'Đã xác nhận',
    SHIPPED: 'Đã gửi hàng',
    DELIVERED: 'Đã giao hàng',
    CANCELLED: 'Đã hủy'
};

function formatPrice(price) {
    if (price === null || price === undefined) {
        return 'Chưa cập nhật';
    }

    return `${Number(price).toLocaleString('vi-VN')} đ`;
}

function formatDate(date) {
    if (!date) return 'Chưa cập nhật';

    return new Date(date).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function ShipmentDetail() {
    const { id } = useParams();

    const [shipment, setShipment] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchShipment = async () => {
            try {
                setIsLoading(true);

                const data = await getShipmentById(id);
                setShipment(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.detail || 'Không thể tải thông tin vận chuyển'
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchShipment();
    }, [id]);

    if (isLoading) {
        return (
            <div className="shipment-detail-loading">
                Đang tải thông tin vận chuyển...
            </div>
        );
    }

    if (!shipment) {
        return (
            <div className="shipment-detail-empty">
                <Package size={48} />
                <h2>Không tìm thấy thông tin vận chuyển</h2>
                <p>Thông tin vận chuyển không tồn tại hoặc bạn không có quyền truy cập.</p>
                <Link to="/orders" className="shipment-detail-back">
                    <ArrowLeft size={18} />
                    Quay lại đơn hàng
                </Link>
            </div>
        );
    }

    const order = shipment.order || {};

    const shippingAddress = [
        order.shipping_address,
        order.shipping_ward,
        order.shipping_district,
        order.shipping_province
    ].filter(Boolean).join(', ');

    return (
        <div className="shipment-detail-page">
            <div className="shipment-detail-header">
                <div>
                    <h1>Chi tiết vận chuyển</h1>
                    <p>Theo dõi thông tin và trạng thái giao hàng của bạn</p>
                </div>

                <Link
                    to={`/orders/${shipment.order_id}`}
                    className="shipment-detail-back"
                >
                    <ArrowLeft size={18} />
                    Quay lại đơn hàng
                </Link>
            </div>

            <div className="shipment-detail-status-card">
                <div className="shipment-detail-status-icon">
                    <Truck size={32} />
                </div>

                <div className="shipment-detail-status-content">
                    <span>Trạng thái vận chuyển</span>
                    <h2>
                        {shippingStatusLabels[shipment.shipping_status] || shipment.shipping_status}
                    </h2>
                    <p>Mã vận đơn: {shipment.tracking_number || 'Chưa có'}</p>
                </div>
            </div>

            <div className="shipment-detail-grid">
                <section className="shipment-detail-card">
                    <div className="shipment-detail-card-title">
                        <Package size={20} />
                        <h3>Thông tin vận chuyển</h3>
                    </div>

                    <div className="shipment-detail-info-list">
                        <div className="shipment-detail-info-item">
                            <span>Mã vận chuyển</span>
                            <strong>{shipment.id}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Đơn hàng</span>
                            <strong>{order.order_number || `#${shipment.order_id}`}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Đơn vị vận chuyển</span>
                            <strong>{shipment.shipping_provider || 'Chưa cập nhật'}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Mã vận đơn</span>
                            <strong>{shipment.tracking_number || 'Chưa có'}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Phí vận chuyển</span>
                            <strong>{formatPrice(shipment.shipping_fee)}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Trạng thái đơn hàng</span>
                            <strong>
                                {orderStatusLabels[order.status] || order.status || 'Chưa cập nhật'}
                            </strong>
                        </div>
                    </div>
                </section>

                <section className="shipment-detail-card">
                    <div className="shipment-detail-card-title">
                        <Calendar size={20} />
                        <h3>Thời gian vận chuyển</h3>
                    </div>

                    <div className="shipment-detail-info-list">
                        <div className="shipment-detail-info-item">
                            <span>Ngày tạo vận chuyển</span>
                            <strong>{formatDate(shipment.created_at)}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Ngày gửi hàng</span>
                            <strong>{formatDate(shipment.shipped_at)}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Ngày giao hàng</span>
                            <strong>{formatDate(shipment.delivered_at)}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Cập nhật lần cuối</span>
                            <strong>{formatDate(shipment.updated_at)}</strong>
                        </div>
                    </div>
                </section>

                <section className="shipment-detail-card">
                    <div className="shipment-detail-card-title">
                        <User size={20} />
                        <h3>Thông tin người nhận</h3>
                    </div>

                    <div className="shipment-detail-info-list">
                        <div className="shipment-detail-info-item">
                            <span>Người nhận</span>
                            <strong>{order.recipient_name || 'Chưa cập nhật'}</strong>
                        </div>

                        <div className="shipment-detail-info-item">
                            <span>Số điện thoại</span>
                            <strong>{order.recipient_phone || 'Chưa cập nhật'}</strong>
                        </div>

                        <div className="shipment-detail-address">
                            <MapPin size={18} />
                            <div>
                                <span>Địa chỉ giao hàng</span>
                                <strong>{shippingAddress || 'Chưa cập nhật'}</strong>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="shipment-detail-card">
                    <div className="shipment-detail-card-title">
                        <Hash size={20} />
                        <h3>Ghi chú</h3>
                    </div>

                    <p className="shipment-detail-note">
                        {shipment.note || 'Không có ghi chú vận chuyển.'}
                    </p>
                </section>
            </div>
        </div>
    );
}

export default ShipmentDetail;
