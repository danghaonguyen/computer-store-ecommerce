
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Pencil, X } from 'lucide-react';

import {
    createBrand,
    getBrandDetail,
    updateBrand,
} from '../../../services/admin/adminBrandService';

import './BrandForm.css';

const initialForm = {
    name: '',
    slug: '',
    description: '',
    logo_url: '',
};

function BrandForm() {
    const { id } = useParams();
    const navigate = useNavigate();

    const isEdit = Boolean(id);

    const [form, setForm] = useState(initialForm);
    const [originalForm, setOriginalForm] = useState(initialForm);

    const [loading, setLoading] = useState(isEdit);
    const [submitting, setSubmitting] = useState(false);
    const [isEditing, setIsEditing] = useState(!isEdit);

    useEffect(() => {
        const initializeForm = async () => {
            if (!isEdit) return;

            try {
                const detail = await getBrandDetail(id);

                const brandForm = {
                    name: detail.name || '',
                    slug: detail.slug || '',
                    description: detail.description || '',
                    logo_url: detail.logo_url || '',
                };

                setForm(brandForm);
                setOriginalForm(brandForm);
            } catch (error) {
                console.error('Fetch brand detail error:', error);

                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải thông tin thương hiệu'
                );

                navigate('/admin/brands');
            } finally {
                setLoading(false);
            }
        };

        initializeForm();
    }, [id, isEdit, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancel = () => {
        setForm(originalForm);
        setIsEditing(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.name.trim() || !form.slug.trim()) {
            toast.error('Tên và slug thương hiệu không được để trống');
            return;
        }

        const payload = {
            name: form.name.trim(),
            slug: form.slug.trim(),
            description: form.description.trim() || null,
            logo_url: form.logo_url.trim() || null,
        };

        try {
            setSubmitting(true);

            if (isEdit) {
                await updateBrand(id, payload);

                toast.success('Cập nhật thương hiệu thành công');

                const updatedForm = {
                    name: payload.name,
                    slug: payload.slug,
                    description: payload.description || '',
                    logo_url: payload.logo_url || '',
                };

                setForm(updatedForm);
                setOriginalForm(updatedForm);
                setIsEditing(false);
            } else {
                await createBrand(payload);

                toast.success('Tạo thương hiệu thành công');
                navigate('/admin/brands');
            }
        } catch (error) {
            console.error('Save brand error:', error);

            if (error.response?.status === 409) {
                toast.error(
                    error.response?.data?.detail ||
                    'Tên hoặc slug thương hiệu đã tồn tại'
                );
            } else if (error.response?.status === 404) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không tìm thấy thương hiệu'
                );
            } else {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể lưu thương hiệu'
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="brand-form-loading">
                Đang tải thông tin thương hiệu...
            </div>
        );
    }

    return (
        <div className="admin-brand-form-page">
            <div className="brand-form-heading">
                <div>
                    <h2>
                        {isEdit
                            ? isEditing
                                ? 'Chỉnh sửa thương hiệu'
                                : 'Chi tiết thương hiệu'
                            : 'Thêm thương hiệu'}
                    </h2>

                    <p>
                        {isEdit
                            ? isEditing
                                ? 'Cập nhật thông tin thương hiệu.'
                                : 'Xem thông tin chi tiết thương hiệu.'
                            : 'Tạo thương hiệu mới cho cửa hàng.'}
                    </p>
                </div>

                <Link to="/admin/brands" className="brand-form-back">
                    <ArrowLeft size={17} />
                    Quay lại
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="brand-form">
                <div className="brand-form-grid">
                    <div className="brand-form-group">
                        <label htmlFor="name">
                            Tên thương hiệu <span>*</span>
                        </label>

                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Ví dụ: ASUS"
                            maxLength={100}
                            required
                            disabled={isEdit && !isEditing}
                        />
                    </div>

                    <div className="brand-form-group">
                        <label htmlFor="slug">
                            Slug <span>*</span>
                        </label>

                        <input
                            id="slug"
                            name="slug"
                            type="text"
                            value={form.slug}
                            onChange={handleChange}
                            placeholder="Ví dụ: asus"
                            maxLength={120}
                            required
                            disabled={isEdit && !isEditing}
                        />
                    </div>

                    <div className="brand-form-group brand-form-full">
                        <label htmlFor="logo_url">URL logo</label>

                        <input
                            id="logo_url"
                            name="logo_url"
                            type="url"
                            value={form.logo_url}
                            onChange={handleChange}
                            placeholder="https://example.com/logo.png"
                            maxLength={500}
                            disabled={isEdit && !isEditing}
                        />
                    </div>

                    <div className="brand-form-group brand-form-full">
                        <label htmlFor="description">Mô tả</label>

                        <textarea
                            id="description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Nhập mô tả thương hiệu..."
                            rows={5}
                            disabled={isEdit && !isEditing}
                        />
                    </div>
                </div>

                {form.logo_url && (
                    <div className="brand-logo-preview">
                        <label>Xem trước logo</label>

                        <img
                            src={form.logo_url}
                            alt="Brand logo preview"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    </div>
                )}

                <div className="brand-form-actions">
                    {isEdit ? (
                        isEditing ? (
                            <>
                                <button
                                    type="button"
                                    className="brand-form-cancel"
                                    onClick={handleCancel}
                                    disabled={submitting}
                                >
                                    <X size={17} />
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="brand-form-submit"
                                    disabled={submitting}
                                >
                                    <Save size={17} />

                                    {submitting
                                        ? 'Đang lưu...'
                                        : 'Lưu thay đổi'}
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                className="brand-form-submit"
                                onClick={handleEdit}
                            >
                                <Pencil size={17} />
                                Chỉnh sửa
                            </button>
                        )
                    ) : (
                        <>
                            <Link
                                to="/admin/brands"
                                className="brand-form-cancel"
                            >
                                Hủy
                            </Link>

                            <button
                                type="submit"
                                className="brand-form-submit"
                                disabled={submitting}
                            >
                                <Save size={17} />

                                {submitting
                                    ? 'Đang lưu...'
                                    : 'Tạo thương hiệu'}
                            </button>
                        </>
                    )}
                </div>
            </form>
        </div>
    );
}

export default BrandForm;
