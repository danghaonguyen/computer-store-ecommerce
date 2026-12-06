
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Save,
    Warehouse,
    MapPin,
    Phone,
} from 'lucide-react';
import toast from 'react-hot-toast';

import adminWarehouseService from '../../../services/admin/adminWarehouseService';
import './Warehouses.css';

function WarehouseForm() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: '',
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.name.trim() || !formData.address.trim()) {
            toast.error('Vui lòng điền đầy đủ các trường bắt buộc');
            return;
        }

        const payload = {
            name: formData.name.trim(),
            address: formData.address.trim(),
            phone: formData.phone.trim() || null,
        };

        try {
            setLoading(true);

            const result =
                await adminWarehouseService.createWarehouse(payload);

            toast.success('Tạo kho hàng thành công');

            navigate(`/admin/warehouses/${result.id}`);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tạo kho hàng'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="warehouse-page warehouse-create-page">
            <div className="warehouse-page-header">
                <div className="warehouse-create-heading">
                    <h1>Thêm kho hàng</h1>
                    <p>
                        Tạo kho hàng mới để quản lý hàng tồn kho.
                    </p>
                </div>

                <Link
                    to="/admin/warehouses"
                    className="warehouse-back-link"
                >
                    <ArrowLeft size={17} />
                    Quay lại danh sách kho
                </Link>
            </div>

            <form
                className="warehouse-form warehouse-create-form"
                onSubmit={handleSubmit}
            >
                <div className="warehouse-form-section">
                    <div className="warehouse-create-section-heading">
                        <div className="warehouse-create-section-icon">
                            <Warehouse size={20} />
                        </div>

                        <div>
                            <h2>Thông tin kho hàng</h2>
                            <p>
                                Nhập các thông tin cơ bản của kho hàng mới.
                            </p>
                        </div>
                    </div>

                    <div className="warehouse-form-grid">
                        <div className="warehouse-form-group">
                            <label htmlFor="warehouse-name">
                                Tên kho hàng <span>*</span>
                            </label>

                            <input
                                id="warehouse-name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Nhập tên kho hàng"
                                maxLength={150}
                                required
                            />
                        </div>

                        <div className="warehouse-form-group">
                            <label htmlFor="warehouse-phone">
                                <Phone size={15} />
                                Số điện thoại
                            </label>

                            <input
                                id="warehouse-phone"
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Nhập số điện thoại"
                                maxLength={20}
                            />
                        </div>

                        <div className="warehouse-form-group full-width">
                            <label htmlFor="warehouse-address">
                                <MapPin size={15} />
                                Địa chỉ <span>*</span>
                            </label>

                            <textarea
                                id="warehouse-address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Nhập địa chỉ đầy đủ của kho hàng"
                                rows={4}
                                required
                            />
                        </div>
                    </div>

                    <div className="warehouse-info-note">
                        <strong>Lưu ý:</strong> Tên kho hàng phải là duy nhất.
                        Số điện thoại không bắt buộc.
                    </div>
                </div>

                <div className="warehouse-form-actions">
                    <Link
                        to="/admin/warehouses"
                        className="warehouse-cancel-btn"
                    >
                        Hủy
                    </Link>

                    <button
                        type="submit"
                        className="warehouse-primary-btn"
                        disabled={loading}
                    >
                        <Save size={17} />
                        {loading ? 'Đang tạo...' : 'Tạo kho hàng'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default WarehouseForm;
