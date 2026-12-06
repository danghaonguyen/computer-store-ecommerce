
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Warehouse,
    MapPin,
    Phone,
    Pencil,
    Save,
    X,
} from 'lucide-react';
import toast from 'react-hot-toast';

import adminWarehouseService from '../../../services/admin/adminWarehouseService';
import './Warehouses.css';

function WarehouseDetail() {
    const { id } = useParams();

    const [warehouse, setWarehouse] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: '',
    });

    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchWarehouse = async () => {
            try {
                setLoading(true);

                const data =
                    await adminWarehouseService.getWarehouseDetail(id);

                setWarehouse(data);
                setFormData({
                    name: data.name || '',
                    address: data.address || '',
                    phone: data.phone || '',
                });
            } catch (error) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải thông tin kho hàng'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchWarehouse();
    }, [id]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleEdit = () => {
        setFormData({
            name: warehouse.name || '',
            address: warehouse.address || '',
            phone: warehouse.phone || '',
        });

        setEditing(true);
    };

    const handleCancel = () => {
        setFormData({
            name: warehouse.name || '',
            address: warehouse.address || '',
            phone: warehouse.phone || '',
        });

        setEditing(false);
    };

    const handleSave = async () => {
        if (!formData.name.trim()) {
            toast.error('Tên kho hàng không được để trống');
            return;
        }

        if (!formData.address.trim()) {
            toast.error('Địa chỉ kho hàng không được để trống');
            return;
        }

        try {
            setSaving(true);

            const payload = {
                name: formData.name.trim(),
                address: formData.address.trim(),
                phone: formData.phone.trim() || null,
            };

            const updatedWarehouse =
                await adminWarehouseService.updateWarehouse(id, payload);

            setWarehouse((prev) => ({
                ...prev,
                ...updatedWarehouse,
                ...payload,
            }));

            setEditing(false);
            toast.success('Cập nhật kho hàng thành công');
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật kho hàng'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="warehouse-page">
                <div className="warehouse-message">
                    Đang tải thông tin kho hàng...
                </div>
            </div>
        );
    }

    if (!warehouse) {
        return (
            <div className="warehouse-page">
                <div className="warehouse-message">
                    Không tìm thấy thông tin kho hàng.
                    <div>
                        <Link
                            to="/admin/warehouses"
                            className="warehouse-back-link"
                        >
                            Quay lại danh sách kho
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="warehouse-page">
            <div className="warehouse-page-header">
                <div>
                    <h1>Chi tiết kho hàng</h1>
                    <p>Xem và quản lý thông tin kho hàng.</p>
                </div>

                <div className="warehouse-detail-header-actions">
                    {!editing ? (
                        <button
                            type="button"
                            className="warehouse-primary-btn"
                            onClick={handleEdit}
                        >
                            <Pencil size={17} />
                            Chỉnh sửa
                        </button>
                    ) : (
                        <>
                            <button
                                type="button"
                                className="warehouse-secondary-btn"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                <X size={17} />
                                Hủy
                            </button>

                            <button
                                type="button"
                                className="warehouse-primary-btn"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                <Save size={17} />
                                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                            </button>
                        </>
                    )}

                    <Link
                        to="/admin/warehouses"
                        className="warehouse-secondary-btn"
                    >
                        <ArrowLeft size={17} />
                        Quay lại danh sách
                    </Link>
                </div>
            </div>

            <div className="warehouse-detail-grid">
                <div className="warehouse-detail-card">
                    <div className="warehouse-detail-heading">
                        <Warehouse size={21} />
                        <h2>Thông tin kho hàng</h2>
                    </div>

                    <div className="warehouse-detail-row">
                        <span>Mã kho</span>
                        <strong>{warehouse.id}</strong>
                    </div>

                    <div className="warehouse-detail-row">
                        <span>Tên kho hàng</span>

                        {editing ? (
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                maxLength={255}
                                placeholder="Nhập tên kho hàng"
                                disabled={saving}
                            />
                        ) : (
                            <strong>{warehouse.name}</strong>
                        )}
                    </div>

                    <div className="warehouse-detail-row">
                        <span>Trạng thái</span>
                        <strong>
                            <span
                                className={`warehouse-status ${
                                    warehouse.is_active
                                        ? 'active'
                                        : 'inactive'
                                }`}
                            >
                                {warehouse.is_active
                                    ? 'Đang hoạt động'
                                    : 'Ngừng hoạt động'}
                            </span>
                        </strong>
                    </div>

                    <div className="warehouse-detail-row">
                        <span>Ngày tạo</span>
                        <strong>
                            {new Date(
                                warehouse.created_at
                            ).toLocaleString('vi-VN')}
                        </strong>
                    </div>
                </div>

                <div className="warehouse-detail-card">
                    <div className="warehouse-detail-heading">
                        <MapPin size={21} />
                        <h2>Thông tin liên hệ</h2>
                    </div>

                    <div className="warehouse-detail-row">
                        <span>
                            <MapPin size={15} /> Địa chỉ
                        </span>

                        {editing ? (
                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Nhập địa chỉ kho hàng"
                                disabled={saving}
                            />
                        ) : (
                            <strong>{warehouse.address}</strong>
                        )}
                    </div>

                    <div className="warehouse-detail-row">
                        <span>
                            <Phone size={15} /> Số điện thoại
                        </span>

                        {editing ? (
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                maxLength={20}
                                placeholder="Nhập số điện thoại"
                                disabled={saving}
                            />
                        ) : (
                            <strong>
                                {warehouse.phone || 'Chưa cung cấp'}
                            </strong>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default WarehouseDetail;
