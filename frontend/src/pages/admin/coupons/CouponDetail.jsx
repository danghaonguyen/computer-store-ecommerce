
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    CalendarDays,
    Edit,
    Save,
    X,
    Power,
    TicketPercent,
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminCouponService from '../../../services/admin/adminCouponService';
import './CouponDetail.css';

const toDateTimeLocal = (value) => {
    if (!value) return '';

    const date = new Date(value);
    const timezoneOffset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - timezoneOffset)
        .toISOString()
        .slice(0, 16);
};

const formatDate = (value) => {
    if (!value) return '—';

    return new Date(value).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const formatCurrency = (value) => {
    if (value === null || value === undefined) return 'Không giới hạn';

    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(Number(value));
};

const getStatus = (coupon) => {
    if (!coupon.is_active) return 'inactive';

    const now = new Date();

    if (new Date(coupon.end_at) < now) return 'expired';
    if (new Date(coupon.start_at) > now) return 'upcoming';

    return 'active';
};

const STATUS_LABELS = {
    active: 'Đang hoạt động',
    inactive: 'Đã tắt',
    expired: 'Hết hạn',
    upcoming: 'Sắp diễn ra',
};

const createFormData = (coupon) => ({
    code: coupon.code || '',
    description: coupon.description || '',
    discount_type: coupon.discount_type || 'PERCENTAGE',
    discount_value: String(coupon.discount_value ?? ''),
    minimum_order_amount: String(coupon.minimum_order_amount ?? '0'),
    maximum_discount_amount:
        coupon.maximum_discount_amount == null
            ? ''
            : String(coupon.maximum_discount_amount),
    usage_limit:
        coupon.usage_limit == null ? '' : String(coupon.usage_limit),
    usage_limit_per_user: String(coupon.usage_limit_per_user ?? 1),
    start_at: toDateTimeLocal(coupon.start_at),
    end_at: toDateTimeLocal(coupon.end_at),
});

function CouponDetail() {
    const { id } = useParams();

    const [coupon, setCoupon] = useState(null);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const fetchCoupon = async () => {
        try {
            setLoading(true);

            const data = await adminCouponService.getCouponDetail(id);

            setCoupon(data);
            setFormData(createFormData(data));
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Không thể tải thông tin coupon'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupon();
    }, [id]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleCancelEdit = () => {
        setFormData(createFormData(coupon));
        setEditing(false);
    };

    const handleUpdate = async (event) => {
        event.preventDefault();

        if (!formData.code.trim()) {
            toast.error('Mã coupon không được để trống');
            return;
        }

        if (
            !formData.discount_value ||
            Number(formData.discount_value) <= 0
        ) {
            toast.error('Giá trị giảm giá phải lớn hơn 0');
            return;
        }

        if (
            formData.discount_type === 'PERCENTAGE' &&
            Number(formData.discount_value) > 100
        ) {
            toast.error('Giảm giá phần trăm không được vượt quá 100%');
            return;
        }

        if (!formData.start_at || !formData.end_at) {
            toast.error('Vui lòng nhập thời gian áp dụng');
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

        if (Number(formData.minimum_order_amount) < 0) {
            toast.error('Đơn hàng tối thiểu không được nhỏ hơn 0');
            return;
        }

        if (
            formData.usage_limit &&
            Number(formData.usage_limit) <= 0
        ) {
            toast.error('Giới hạn sử dụng phải lớn hơn 0');
            return;
        }

        if (Number(formData.usage_limit_per_user) <= 0) {
            toast.error('Lượt sử dụng mỗi người phải lớn hơn 0');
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

            const updatedCoupon = await adminCouponService.updateCoupon(
                id,
                payload
            );

            setCoupon(updatedCoupon);
            setFormData(createFormData(updatedCoupon));
            toast.success('Cập nhật coupon thành công');
        } catch (error) {
            toast.error(
                error.response?.data?.detail || 'Không thể cập nhật coupon'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async () => {
        const nextStatus = !coupon.is_active;

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn ${nextStatus ? 'kích hoạt' : 'tắt'
            } coupon "${coupon.code}" không?`
        );

        if (!confirmed) return;

        try {
            setUpdatingStatus(true);

            const updatedCoupon =
                await adminCouponService.updateCouponStatus(
                    coupon.id,
                    nextStatus
                );

            setCoupon(updatedCoupon);
            setFormData(createFormData(updatedCoupon));

            toast.success(
                nextStatus
                    ? 'Kích hoạt coupon thành công'
                    : 'Đã tắt coupon'
            );
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật trạng thái coupon'
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    if (loading) {
        return (
            <div className="coupon-detail-message">
                Đang tải thông tin coupon...
            </div>
        );
    }

    if (!coupon) {
        return (
            <div className="coupon-detail-message">
                <p>Không tìm thấy coupon.</p>
                <Link to="/admin/coupons">Quay lại danh sách</Link>
            </div>
        );
    }

    const status = getStatus(coupon);

    return (
        <div className="coupon-detail-page">
            <div className="coupon-detail-header">
                <div className="coupon-detail-header-info">
                    <h1>Chi tiết coupon</h1>
                    <p>Quản lý thông tin và điều kiện sử dụng mã giảm giá</p>
                </div>

                <div className="coupon-detail-header-actions">
                    <button
                        type="button"
                        className="coupon-detail-back"
                        onClick={() => window.history.back()}
                    >
                        <ArrowLeft size={17} />
                        Quay lại
                    </button>

                    {!editing ? (
                        <button
                            type="button"
                            className="coupon-detail-edit-btn"
                            onClick={() => setEditing(true)}
                        >
                            <Edit size={17} />
                            Chỉnh sửa
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="coupon-detail-cancel-btn"
                            onClick={handleCancelEdit}
                            disabled={saving}
                        >
                            <X size={17} />
                            Hủy chỉnh sửa
                        </button>
                    )}
                </div>
            </div>

            <div className="coupon-detail-summary">
                <div className="coupon-detail-summary-icon">
                    <TicketPercent size={28} />
                </div>

                <div className="coupon-detail-summary-info">
                    <strong>{coupon.code}</strong>
                    <span>{coupon.description || 'Không có mô tả'}</span>
                </div>

                <span className={`coupon-detail-status ${status}`}>
                    {STATUS_LABELS[status]}
                </span>
            </div>

            <form onSubmit={handleUpdate}>
                <div className="coupon-detail-card">
                    <div className="coupon-detail-section-title">
                        <h2>Thông tin cơ bản</h2>
                    </div>

                    <div className="coupon-detail-grid">
                        <div className="coupon-detail-field">
                            <label htmlFor="code">Mã coupon</label>
                            <input
                                id="code"
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                disabled={!editing || saving}
                                maxLength={50}
                                required
                            />
                        </div>

                        <div className="coupon-detail-field">
                            <label htmlFor="description">Mô tả</label>
                            <input
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                disabled={!editing || saving}
                            />
                        </div>
                    </div>
                </div>

                <div className="coupon-detail-card">
                    <div className="coupon-detail-section-title">
                        <h2>Thiết lập giảm giá</h2>
                    </div>

                    <div className="coupon-detail-grid">
                        <div className="coupon-detail-field">
                            <label htmlFor="discount_type">Loại giảm giá</label>
                            <select
                                id="discount_type"
                                name="discount_type"
                                value={formData.discount_type}
                                onChange={handleChange}
                                disabled={!editing || saving}
                            >
                                <option value="PERCENTAGE">Phần trăm (%)</option>
                                <option value="FIXED">Số tiền cố định</option>
                            </select>
                        </div>

                        <div className="coupon-detail-field">
                            <label htmlFor="discount_value">
                                Giá trị giảm giá
                            </label>
                            <input
                                id="discount_value"
                                name="discount_value"
                                type="number"
                                min="0.01"
                                step="any"
                                value={formData.discount_value}
                                onChange={handleChange}
                                disabled={!editing || saving}
                                required
                            />
                        </div>

                        <div className="coupon-detail-field">
                            <label htmlFor="minimum_order_amount">
                                Đơn hàng tối thiểu (VNĐ)
                            </label>
                            <input
                                id="minimum_order_amount"
                                name="minimum_order_amount"
                                type="number"
                                min="0"
                                step="any"
                                value={formData.minimum_order_amount}
                                onChange={handleChange}
                                disabled={!editing || saving}
                            />
                        </div>

                        <div className="coupon-detail-field">
                            <label htmlFor="maximum_discount_amount">
                                Giảm tối đa (VNĐ)
                            </label>
                            <input
                                id="maximum_discount_amount"
                                name="maximum_discount_amount"
                                type="number"
                                min="0.01"
                                step="any"
                                value={formData.maximum_discount_amount}
                                onChange={handleChange}
                                disabled={!editing || saving}
                                placeholder="Không giới hạn"
                            />
                        </div>
                    </div>
                </div>

                <div className="coupon-detail-card">
                    <div className="coupon-detail-section-title">
                        <h2>Giới hạn sử dụng</h2>
                    </div>

                    <div className="coupon-detail-grid">
                        <div className="coupon-detail-field">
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
                                disabled={!editing || saving}
                                placeholder="Không giới hạn"
                            />
                        </div>

                        <div className="coupon-detail-field">
                            <label htmlFor="usage_limit_per_user">
                                Lượt sử dụng mỗi người
                            </label>
                            <input
                                id="usage_limit_per_user"
                                name="usage_limit_per_user"
                                type="number"
                                min="1"
                                step="1"
                                value={formData.usage_limit_per_user}
                                onChange={handleChange}
                                disabled={!editing || saving}
                                required
                            />
                        </div>

                        <div className="coupon-detail-field">
                            <label>Đã sử dụng</label>
                            <input value={coupon.used_count} disabled />
                        </div>
                    </div>
                </div>

                <div className="coupon-detail-card">
                    <div className="coupon-detail-section-title">
                        <CalendarDays size={19} />
                        <h2>Thời gian áp dụng</h2>
                    </div>

                    <div className="coupon-detail-grid">
                        <div className="coupon-detail-field">
                            <label htmlFor="start_at">Thời gian bắt đầu</label>
                            <input
                                id="start_at"
                                name="start_at"
                                type="datetime-local"
                                value={formData.start_at}
                                onChange={handleChange}
                                disabled={!editing || saving}
                                required
                            />
                        </div>

                        <div className="coupon-detail-field">
                            <label htmlFor="end_at">Thời gian kết thúc</label>
                            <input
                                id="end_at"
                                name="end_at"
                                type="datetime-local"
                                value={formData.end_at}
                                onChange={handleChange}
                                disabled={!editing || saving}
                                required
                            />
                        </div>
                    </div>
                </div>

                {editing && (
                    <div className="coupon-detail-form-actions">
                        <button
                            type="button"
                            className="coupon-detail-cancel-btn"
                            onClick={handleCancelEdit}
                            disabled={saving}
                        >
                            Hủy
                        </button>

                        <button
                            type="submit"
                            className="coupon-detail-save-btn"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>
                    </div>
                )}
            </form>

            <div className="coupon-detail-card coupon-detail-account">
                <div>
                    <h2>Trạng thái coupon</h2>
                    <p>
                        {coupon.is_active
                            ? 'Coupon hiện đang được kích hoạt trong hệ thống.'
                            : 'Coupon hiện đang bị tắt.'}
                    </p>
                </div>

                <button
                    type="button"
                    className={`coupon-detail-status-btn ${coupon.is_active ? 'deactivate' : 'activate'
                        }`}
                    onClick={handleToggleStatus}
                    disabled={updatingStatus}
                >
                    <Power size={17} />
                    {updatingStatus
                        ? 'Đang cập nhật...'
                        : coupon.is_active
                            ? 'Tắt coupon'
                            : 'Kích hoạt coupon'}
                </button>
            </div>

            <div className="coupon-detail-meta">
                <span>ID: {coupon.id}</span>
                <span>Ngày tạo: {formatDate(coupon.created_at)}</span>
            </div>
        </div>
    );
}

export default CouponDetail;
