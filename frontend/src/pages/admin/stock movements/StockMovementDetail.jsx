import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowDownToLine,
    ArrowUpFromLine,
    RefreshCw,
    ArrowLeftRight,
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminStockMovementService from '../../../services/admin/adminStockMovementService';
import './StockMovements.css';

const movementConfig = {
    IN: {
        label: 'Nhập kho',
        className: 'movement-in',
        icon: ArrowDownToLine,
    },
    OUT: {
        label: 'Xuất kho',
        className: 'movement-out',
        icon: ArrowUpFromLine,
    },
    ADJUSTMENT_IN: {
        label: 'Điều chỉnh tăng',
        className: 'movement-adjustment-in',
        icon: RefreshCw,
    },
    ADJUSTMENT_OUT: {
        label: 'Điều chỉnh giảm',
        className: 'movement-adjustment-out',
        icon: RefreshCw,
    },
};

function StockMovementDetail() {
    const { id } = useParams();

    const [movement, setMovement] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                setLoading(true);

                const data =
                    await adminStockMovementService.getStockMovementDetail(id);

                setMovement(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải thông tin giao dịch.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDetail();
    }, [id]);

    const formatDate = (date) => {
        if (!date) return '—';

        return new Date(date).toLocaleString('vi-VN');
    };

    if (loading) {
        return (
            <div className="stock-movement-page">
                <div className="movement-loading">
                    Đang tải thông tin giao dịch...
                </div>
            </div>
        );
    }

    if (!movement) {
        return (
            <div className="stock-movement-page">
                <div className="movement-not-found">
                    <h2>Không tìm thấy giao dịch</h2>

                    <Link to="/admin/stock-movements">
                        Quay lại danh sách
                    </Link>
                </div>
            </div>
        );
    }

    const config = movementConfig[movement.movement_type];
    const Icon = config?.icon || ArrowLeftRight;

    return (
        <div className="stock-movement-page">
            <div className="stock-movement-header">
                <div>
                    <h1>Chi tiết giao dịch {movement.id}</h1>
                    <p>Thông tin chi tiết lịch sử xuất nhập kho</p>
                </div>

                <Link
                    to="/admin/stock-movements"
                    className="movement-back-btn"
                >
                    <ArrowLeft size={17} />
                    Quay lại
                </Link>
            </div>

            <div className="stock-movement-detail">
                <div className="movement-detail-heading">
                    <div className="movement-detail-icon">
                        <Icon size={25} />
                    </div>

                    <div>
                        <h2>Giao dịch {movement.id}</h2>

                        <span
                            className={`movement-type-badge ${
                                config?.className || ''
                            }`}
                        >
                            {config?.label || movement.movement_type}
                        </span>
                    </div>
                </div>

                <div className="movement-detail-grid">
                    <div className="movement-detail-item">
                        <span>Mã giao dịch</span>
                        <strong>{movement.id}</strong>
                    </div>

                    <div className="movement-detail-item">
                        <span>Inventory ID</span>
                        <strong>{movement.inventory_id}</strong>
                    </div>

                    <div className="movement-detail-item">
                        <span>Supplier ID</span>
                        <strong>
                            {movement.supplier_id
                                ? `${movement.supplier_id}`
                                : 'Không có'}
                        </strong>
                    </div>

                    <div className="movement-detail-item">
                        <span>Loại giao dịch</span>
                        <strong>
                            {config?.label || movement.movement_type}
                        </strong>
                    </div>

                    <div className="movement-detail-item">
                        <span>Số lượng</span>
                        <strong className="movement-detail-quantity">
                            {movement.quantity}
                        </strong>
                    </div>

                    <div className="movement-detail-item">
                        <span>Thời gian giao dịch</span>
                        <strong>
                            {formatDate(movement.created_at)}
                        </strong>
                    </div>

                    <div className="movement-detail-item full-width">
                        <span>Ghi chú</span>
                        <strong>
                            {movement.note || 'Không có ghi chú'}
                        </strong>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default StockMovementDetail;