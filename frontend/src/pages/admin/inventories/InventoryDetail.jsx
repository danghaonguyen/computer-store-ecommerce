
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Package, Warehouse } from 'lucide-react';
import toast from 'react-hot-toast';

import adminInventoryService from '../../../services/admin/adminInventoryService';
import './Inventories.css';

function InventoryDetail() {
    const { id } = useParams();

    const [inventory, setInventory] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInventory = async () => {
            try {
                setLoading(true);

                const data = await adminInventoryService.getInventoryDetail(id);

                setInventory(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải thông tin tồn kho'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchInventory();
    }, [id]);

    if (loading) {
        return (
            <div className="inventory-page">
                <div className="inventory-message">
                    Đang tải thông tin tồn kho...
                </div>
            </div>
        );
    }

    if (!inventory) {
        return (
            <div className="inventory-page">
                <div className="inventory-message">
                    Không tìm thấy thông tin tồn kho.

                    <div>
                        <Link
                            to="/admin/inventories"
                            className="inventory-back-link"
                        >
                            Quay lại danh sách tồn kho
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const availableQuantity =
        inventory.quantity - inventory.reserved_quantity;

    return (
        <div className="inventory-page">
            {/* PAGE HEADER */}
            <div className="inventory-page-header">
                <div>
                    <h1>Chi tiết tồn kho - {inventory.id}</h1>
                    <p>
                        Xem thông tin kho hàng và số lượng tồn kho của sản phẩm.
                    </p>
                </div>

                <Link
                    to="/admin/inventories"
                    className="inventory-back-link"
                >
                    <ArrowLeft size={17} />
                    Quay lại danh sách
                </Link>
            </div>

            {/* DETAIL INFORMATION */}
            <div className="inventory-detail-grid">
                {/* WAREHOUSE INFORMATION */}
                <div className="inventory-detail-card">
                    <div className="inventory-detail-heading">
                        <Warehouse size={20} />
                        <h2>Thông tin kho hàng</h2>
                    </div>

                    <div className="inventory-detail-row">
                        <span>Tên kho hàng</span>
                        <strong>{inventory.warehouse_name}</strong>
                    </div>

                    <div className="inventory-detail-row">
                        <span>Mã kho</span>
                        <strong>{inventory.warehouse_id}</strong>
                    </div>
                </div>

                {/* PRODUCT INFORMATION */}
                <div className="inventory-detail-card">
                    <div className="inventory-detail-heading">
                        <Package size={20} />
                        <h2>Thông tin sản phẩm</h2>
                    </div>

                    <div className="inventory-detail-row">
                        <span>Tên sản phẩm</span>
                        <strong>{inventory.product_name}</strong>
                    </div>

                    <div className="inventory-detail-row">
                        <span>Phiên bản</span>
                        <strong>{inventory.variant_name}</strong>
                    </div>

                    <div className="inventory-detail-row">
                        <span>Mã SKU</span>
                        <strong>{inventory.sku}</strong>
                    </div>

                    <div className="inventory-detail-row">
                        <span>Mã phiên bản sản phẩm</span>
                        <strong>{inventory.product_variant_id}</strong>
                    </div>
                </div>
            </div>

            {/* STOCK INFORMATION */}
            <div className="inventory-detail-card inventory-quantity-card">
                <h2>Thông tin số lượng tồn kho</h2>

                <div className="inventory-quantity-grid">
                    <div>
                        <span>Tổng số lượng</span>
                        <strong>{inventory.quantity}</strong>
                    </div>

                    <div>
                        <span>Số lượng đã đặt trước</span>
                        <strong>{inventory.reserved_quantity}</strong>
                    </div>

                    <div>
                        <span>Số lượng có thể bán</span>
                        <strong>{availableQuantity}</strong>
                    </div>
                </div>

                <div className="inventory-detail-row">
                    <span>Cập nhật lần cuối</span>
                    <strong>
                        {new Date(
                            inventory.updated_at
                        ).toLocaleString('vi-VN')}
                    </strong>
                </div>
            </div>
        </div>
    );
}

export default InventoryDetail;
