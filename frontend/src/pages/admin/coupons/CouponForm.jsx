
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, TicketPercent } from 'lucide-react';
import { toast } from 'react-toastify';

import adminCouponService from '../../../services/admin/adminCouponService';
import './CouponForm.css';

const initialFormData = {
    code: '',
    description: '',
    discount_type: 'PERCENTAGE',
    discount_value: '',
    minimum_order_amount: '0',
    maximum_discount_amount: '',
    usage_limit: '',
    usage_limit_per_user: '1',
    start_at: '',
    end_at: '',
};

function CouponForm() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState(initialFormData);
    const [saving, setSaving] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.code.trim()) {
            toast.error('Vui lòng nhập mã giảm giá');
            return;
        }

        if (!formData.discount_value || Number(formData.discount_value) <= 0) {
            toast.error('Giá trị giảm giá phải lớn hơn 0');
            return;
        }

        if (
            formData.discount_type === 'PERCENTAGE' &&
            Number(formData.discount_value) > 100
        ) {
            toast.error('Mức giảm giá phần trăm không được vượt quá 100%');
            return;
        }

        if (!formData.start_at || !formData.end_at) {
            toast.error('Vui lòng chọn thời gian bắt đầu và kết thúc');
            return;
        }

        if (new Date(formData.end_at) <= new Date(formData.start_at)) {
            toast.error('Thời gian kết thúc phải sau thời gian bắt đầu');
            return;
        }

        if (
            formData.maximum_discount_amount &&
            Number(formData.maximum_discount_amount) <= 0
        ) {
            toast.error('Mức giảm tối đa phải lớn hơn 0');
            return;
        }

        if (
            formData.usage_limit &&
            Number(formData.usage_limit) <= 0
        ) {
            toast.error('Giới hạn sử dụng phải lớn hơn 0');
            return;
        }

        const payload = {
            code: formData.code.trim().toUpperCase(),
            description: formData.description.trim() || null,
            discount_type: formData.discount_type,
            discount_value: formData.discount_value,
            minimum_order_amount: formData.minimum_order_amount || '0',
            maximum_discount_amount:
                formData.maximum_discount_amount || null,
            usage_limit: formData.usage_limit
                ? Number(formData.usage_limit)
                : null,
            usage_limit_per_user: Number(formData.usage_limit_per_user),
            start_at: new Date(formData.start_at).toISOString(),
            end_at: new Date(formData.end_at).toISOString(),
        };

        try {
            setSaving(true);

            const createdCoupon = await adminCouponService.createCoupon(payload);

            toast.success('Tạo mã giảm giá thành công');

            navigate(`/admin/coupons/${createdCoupon.id}`);
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Không thể tạo mã giảm giá'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="coupon-form-page">
            <div className="coupon-form-header">
                <div className="coupon-form-heading">
                    <h1>Thêm mã giảm giá</h1>
                    <p>Thiết lập thông tin và điều kiện sử dụng mã giảm giá.</p>
                </div>

                <Link to="/admin/coupons" className="coupon-back-link">
                    <ArrowLeft size={17} />
                    Quay lại danh sách
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="coupon-form">
                <div className="coupon-form-card">
                    <div className="coupon-form-section-title">
                        <TicketPercent size={20} />
                        <h2>Thông tin cơ bản</h2>
                    </div>

                    <div className="coupon-form-grid">
                        <div className="coupon-form-field">
                            <label htmlFor="code">
                                Mã giảm giá <span>*</span>
                            </label>
                            <input
                                id="code"
                                name="code"
                                type="text"
                                value={formData.code}
                                onChange={handleChange}
                                placeholder="Ví dụ: WELCOME20"
                                maxLength={50}
                                required
                            />
                            <small>
                                Mã giảm giá sẽ tự động chuyển thành chữ in hoa.
                            </small>
                        </div>

                        <div className="coupon-form-field">
                            <label htmlFor="description">Mô tả</label>
                            <input
                                id="description"
                                name="description"
                                type="text"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Nhập mô tả chương trình giảm giá"
                            />
                        </div>
                    </div>
                </div>

                <div className="coupon-form-card">
                    <div className="coupon-form-section-title">
                        <h2>Thiết lập giảm giá</h2>
                    </div>

                    <div className="coupon-form-grid">
                        <div className="coupon-form-field">
                            <label htmlFor="discount_type">
                                Loại giảm giá <span>*</span>
                            </label>
                            <select
                                id="discount_type"
                                name="discount_type"
                                value={formData.discount_type}
                                onChange={handleChange}
                            >
                                <option value="PERCENTAGE">
                                    Theo phần trăm (%)
                                </option>
                                <option value="FIXED">
                                    Số tiền cố định (VNĐ)
                                </option>
                            </select>
                        </div>

                        <div className="coupon-form-field">
                            <label htmlFor="discount_value">
                                Giá trị giảm giá <span>*</span>
                            </label>
                            <input
                                id="discount_value"
                                name="discount_value"
                                type="number"
                                min="0.01"
                                step="any"
                                value={formData.discount_value}
                                onChange={handleChange}
                                placeholder={
                                    formData.discount_type === 'PERCENTAGE'
                                        ? 'Ví dụ: 20'
                                        : 'Ví dụ: 50000'
                                }
                                required
                            />
                        </div>

                        <div className="coupon-form-field">
                            <label htmlFor="minimum_order_amount">
                                Giá trị đơn hàng tối thiểu (VNĐ)
                            </label>
                            <input
                                id="minimum_order_amount"
                                name="minimum_order_amount"
                                type="number"
                                min="0"
                                step="any"
                                value={formData.minimum_order_amount}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="coupon-form-field">
                            <label htmlFor="maximum_discount_amount">
                                Mức giảm tối đa (VNĐ)
                            </label>
                            <input
                                id="maximum_discount_amount"
                                name="maximum_discount_amount"
                                type="number"
                                min="0.01"
                                step="any"
                                value={formData.maximum_discount_amount}
                                onChange={handleChange}
                                placeholder="Để trống nếu không giới hạn"
                            />
                        </div>
                    </div>

                    {formData.discount_type === 'PERCENTAGE' && (
                        <div className="coupon-form-note">
                            Giá trị giảm giá được tính theo phần trăm.
                            Bạn có thể thiết lập mức giảm tối đa hoặc để trống
                            nếu không muốn giới hạn.
                        </div>
                    )}
                </div>

                <div className="coupon-form-card">
                    <div className="coupon-form-section-title">
                        <h2>Giới hạn sử dụng</h2>
                    </div>

                    <div className="coupon-form-grid">
                        <div className="coupon-form-field">
                            <label htmlFor="usage_limit">
                                Tổng lượt sử dụng
                            </label>
                            <input
                                id="usage_limit"
                                name="usage_limit"
                                type="number"
                                min="1"
                                step="1"
                                value={formData.usage_limit}
                                onChange={handleChange}
                                placeholder="Để trống nếu không giới hạn"
                            />
                        </div>

                        <div className="coupon-form-field">
                            <label htmlFor="usage_limit_per_user">
                                Lượt sử dụng mỗi người <span>*</span>
                            </label>
                            <input
                                id="usage_limit_per_user"
                                name="usage_limit_per_user"
                                type="number"
                                min="1"
                                step="1"
                                value={formData.usage_limit_per_user}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="coupon-form-card">
                    <div className="coupon-form-section-title">
                        <h2>Thời gian áp dụng</h2>
                    </div>

                    <div className="coupon-form-grid">
                        <div className="coupon-form-field">
                            <label htmlFor="start_at">
                                Thời gian bắt đầu <span>*</span>
                            </label>
                            <input
                                id="start_at"
                                name="start_at"
                                type="datetime-local"
                                value={formData.start_at}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="coupon-form-field">
                            <label htmlFor="end_at">
                                Thời gian kết thúc <span>*</span>
                            </label>
                            <input
                                id="end_at"
                                name="end_at"
                                type="datetime-local"
                                value={formData.end_at}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="coupon-form-actions">
                    <Link to="/admin/coupons" className="coupon-form-cancel">
                        Hủy
                    </Link>

                    <button
                        type="submit"
                        className="coupon-form-submit"
                        disabled={saving}
                    >
                        <Save size={17} />
                        {saving ? 'Đang tạo...' : 'Tạo mã giảm giá'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default CouponForm;
