
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    CreditCard,
    ShoppingCart,
    Calendar,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    RefreshCw,
    Receipt,
    Code,
    User,
    MapPin,
    Phone,
    Mail
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminPaymentService from '../../../services/admin/adminPaymentService';
import './PaymentDetail.css';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(Number(amount || 0));
};

const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleString('vi-VN', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
};

const getStatusInfo = (status) => {
    const statuses = {
        SUCCESS: {
            label: 'Thành công',
            className: 'success',
            icon: CheckCircle
        },
        PENDING: {
            label: 'Đang chờ',
            className: 'pending',
            icon: Clock
        },
        FAILED: {
            label: 'Thất bại',
            className: 'failed',
            icon: XCircle
        },
        CANCELLED: {
            label: 'Đã hủy',
            className: 'cancelled',
            icon: AlertCircle
        },
        REFUNDED: {
            label: 'Đã hoàn tiền',
            className: 'refunded',
            icon: RefreshCw
        }
    };

    return statuses[status] || {
        label: status || 'Không xác định',
        className: 'unknown',
        icon: AlertCircle
    };
};

const formatGatewayResponse = (response) => {
    if (!response) return '';

    try {
        return JSON.stringify(JSON.parse(response), null, 2);
    } catch {
        return response;
    }
};

const PaymentDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [payment, setPayment] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPaymentDetail = async () => {
            try {
                setLoading(true);

                const data = await adminPaymentService.getPaymentDetail(id);
                setPayment(data);
            } catch (error) {
                console.error('Fetch payment detail error:', error);

                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải thông tin thanh toán'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPaymentDetail();
    }, [id]);

    if (loading) {
        return (
            <div className="payment-detail-loading">
                Đang tải thông tin thanh toán...
            </div>
        );
    }

    if (!payment) {
        return (
            <div className="payment-detail-page">
                <div className="payment-detail-empty">
                    <AlertCircle size={40} />
                    <h2>Không tìm thấy thanh toán</h2>
                    <p>Thanh toán không tồn tại hoặc đã xảy ra lỗi.</p>

                    <button onClick={() => navigate('/admin/payments')}>
                        <ArrowLeft size={17} />
                        Quay lại danh sách
                    </button>
                </div>
            </div>
        );
    }

    const paymentStatus = getStatusInfo(payment.payment_status);
    const PaymentStatusIcon = paymentStatus.icon;

    const order = payment.order;
    console.log('ORDER DATA:', payment.order);
    const customer = order?.user;

    const shippingAddress = [
        order?.shipping_address,
        order?.shipping_ward,
        order?.shipping_district,
        order?.shipping_province
    ].filter(Boolean).join(', ');

    return (
        <div className="payment-detail-page">
            {/* HEADER */}
            <div className="payment-detail-header">
                <div>
                    <h1>Chi tiết thanh toán {payment.id}</h1>
                    <p>Thông tin thanh toán và lịch sử giao dịch</p>
                </div>

                <button
                    className="payment-back-btn"
                    onClick={() => navigate('/admin/payments')}
                >
                    <ArrowLeft size={17} />
                    Quay lại
                </button>
            </div>

            {/* PAYMENT OVERVIEW */}
            <div className="payment-overview-card">
                <div className="payment-overview-top">
                    <div className="payment-overview-icon">
                        <CreditCard size={26} />
                    </div>

                    <div>
                        <span>Tổng số tiền thanh toán</span>
                        <h2>{formatCurrency(payment.amount)}</h2>
                    </div>

                    <span className={`payment-detail-status ${paymentStatus.className}`}>
                        <PaymentStatusIcon size={16} />
                        {paymentStatus.label}
                    </span>
                </div>

                <div className="payment-overview-divider" />

                <div className="payment-overview-info">
                    <div>
                        <span>Mã thanh toán</span>
                        <strong>{payment.id}</strong>
                    </div>

                    <div>
                        <span>Mã đơn hàng</span>
                        <strong>
                            {order?.order_number || `${payment.order_id}`}
                        </strong>
                    </div>

                    <div>
                        <span>Phương thức thanh toán</span>
                        <strong>{payment.payment_method}</strong>
                    </div>

                    <div>
                        <span>Ngày thanh toán</span>
                        <strong>{formatDate(payment.paid_at)}</strong>
                    </div>
                </div>
            </div>

            {/* CUSTOMER INFORMATION */}
            <div className="payment-detail-section">
                <div className="payment-section-heading">
                    <User size={20} />
                    <h2>Thông tin khách hàng</h2>
                </div>

                <div className="payment-info-grid">
                    <div className="payment-info-item">
                        <span>
                            <User size={15} />
                            Họ và tên
                        </span>
                        <strong>
                            {customer?.full_name || customer?.username || '—'}
                        </strong>
                    </div>

                    <div className="payment-info-item">
                        <span>
                            <User size={15} />
                            Username
                        </span>
                        <strong>{customer?.username || '—'}</strong>
                    </div>

                    <div className="payment-info-item">
                        <span>
                            <Mail size={15} />
                            Email
                        </span>
                        <strong>{customer?.email || '—'}</strong>
                    </div>

                    <div className="payment-info-item">
                        <span>
                            <Phone size={15} />
                            Số điện thoại tài khoản
                        </span>
                        <strong>{customer?.phone || '—'}</strong>
                    </div>
                </div>
            </div>

            {/* RECIPIENT INFORMATION */}
            <div className="payment-detail-section">
                <div className="payment-section-heading">
                    <MapPin size={20} />
                    <h2>Thông tin người nhận</h2>
                </div>

                <div className="payment-info-grid">
                    <div className="payment-info-item">
                        <span>
                            <User size={15} />
                            Người nhận
                        </span>
                        <strong>{order?.recipient_name || '—'}</strong>
                    </div>

                    <div className="payment-info-item">
                        <span>
                            <Phone size={15} />
                            Số điện thoại người nhận
                        </span>
                        <strong>{order?.recipient_phone || '—'}</strong>
                    </div>

                    <div className="payment-info-item payment-info-full">
                        <span>
                            <MapPin size={15} />
                            Địa chỉ giao hàng
                        </span>
                        <strong>{shippingAddress || '—'}</strong>
                    </div>
                </div>
            </div>

            {/* PAYMENT INFORMATION */}
            <div className="payment-detail-section">
                <div className="payment-section-heading">
                    <Receipt size={20} />
                    <h2>Thông tin thanh toán</h2>
                </div>

                <div className="payment-info-grid">
                    <div className="payment-info-item">
                        <span>
                            <CreditCard size={15} />
                            Mã thanh toán
                        </span>
                        <strong>{payment.id}</strong>
                    </div>

                    <div className="payment-info-item">
                        <span>
                            <ShoppingCart size={15} />
                            Mã đơn hàng
                        </span>
                        <strong>
                            {order?.order_number || `${payment.order_id}`}
                        </strong>
                    </div>

                    <div className="payment-info-item">
                        <span>
                            <Calendar size={15} />
                            Ngày tạo
                        </span>
                        <strong>{formatDate(payment.created_at)}</strong>
                    </div>

                    <div className="payment-info-item">
                        <span>
                            <Clock size={15} />
                            Cập nhật lần cuối
                        </span>
                        <strong>{formatDate(payment.updated_at)}</strong>
                    </div>
                </div>
            </div>

            {/* TRANSACTION HISTORY */}
            <div className="payment-detail-section">
                <div className="payment-section-heading">
                    <RefreshCw size={20} />
                    <h2>Lịch sử giao dịch</h2>

                    <span className="payment-transaction-count">
                        {payment.transactions?.length || 0} giao dịch
                    </span>
                </div>

                {!payment.transactions?.length ? (
                    <div className="payment-transaction-empty">
                        Chưa có giao dịch nào được ghi nhận.
                    </div>
                ) : (
                    <div className="payment-transaction-list">
                        {payment.transactions.map((transaction) => {
                            const status = getStatusInfo(
                                transaction.transaction_status
                            );

                            const StatusIcon = status.icon;

                            return (
                                <div
                                    className="payment-transaction-card"
                                    key={transaction.id}
                                >
                                    <div className="payment-transaction-header">
                                        <div>
                                            <h3>
                                                Giao dịch {transaction.id}
                                            </h3>

                                            <span className="payment-transaction-code">
                                                {transaction.transaction_code ||
                                                    'Chưa có mã giao dịch'}
                                            </span>
                                        </div>

                                        <span className={`payment-detail-status ${status.className}`}>
                                            <StatusIcon size={15} />
                                            {status.label}
                                        </span>
                                    </div>

                                    <div className="payment-transaction-info">
                                        <div>
                                            <span>Loại giao dịch</span>
                                            <strong>{transaction.transaction_type}</strong>
                                        </div>

                                        <div>
                                            <span>Số tiền</span>
                                            <strong>{formatCurrency(transaction.amount)}</strong>
                                        </div>

                                        <div>
                                            <span>Ngày tạo</span>
                                            <strong>{formatDate(transaction.created_at)}</strong>
                                        </div>
                                    </div>

                                    {transaction.gateway_response && (
                                        <details className="payment-gateway-response">
                                            <summary>
                                                <Code size={16} />
                                                Xem phản hồi từ cổng thanh toán
                                            </summary>

                                            <pre>
                                                {formatGatewayResponse(
                                                    transaction.gateway_response
                                                )}
                                            </pre>
                                        </details>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentDetail;
