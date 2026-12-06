
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Pencil, X } from 'lucide-react';

import {
    createCategory,
    getCategories,
    getCategoryDetail,
    updateCategory,
} from '../../../services/admin/adminCategoryService';

import './CategoryForm.css';

const initialForm = {
    name: '',
    slug: '',
    description: '',
    image_url: '',
    parent_id: '',
};

function CategoryForm() {
    const { id } = useParams();
    const navigate = useNavigate();

    const isEdit = Boolean(id);

    const [form, setForm] = useState(initialForm);
    const [originalForm, setOriginalForm] = useState(initialForm);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(isEdit);
    const [submitting, setSubmitting] = useState(false);
    const [isEditing, setIsEditing] = useState(!isEdit);

    useEffect(() => {
        const initializeForm = async () => {
            try {
                const categoryData = await getCategories();

                setCategories(
                    Array.isArray(categoryData) ? categoryData : []
                );

                if (isEdit) {
                    const detail = await getCategoryDetail(id);

                    const categoryForm = {
                        name: detail.name || '',
                        slug: detail.slug || '',
                        description: detail.description || '',
                        image_url: detail.image_url || '',
                        parent_id:
                            detail.parent_id == null
                                ? ''
                                : String(detail.parent_id),
                    };

                    setForm(categoryForm);
                    setOriginalForm(categoryForm);
                }
            } catch (error) {
                console.error('Initialize category form error:', error);

                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải thông tin danh mục'
                );

                if (isEdit) {
                    navigate('/admin/categories');
                }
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
            toast.error('Tên và slug danh mục không được để trống');
            return;
        }

        const payload = {
            name: form.name.trim(),
            slug: form.slug.trim(),
            description: form.description.trim() || null,
            image_url: form.image_url.trim() || null,
            parent_id:
                form.parent_id === ''
                    ? null
                    : Number(form.parent_id),
        };

        if (
            payload.parent_id !== null &&
            Number(payload.parent_id) === Number(id)
        ) {
            toast.error('Danh mục không thể là danh mục cha của chính nó');
            return;
        }

        try {
            setSubmitting(true);

            if (isEdit) {
                await updateCategory(id, payload);

                toast.success('Cập nhật danh mục thành công');

                const updatedForm = {
                    ...form,
                    parent_id:
                        payload.parent_id === null
                            ? ''
                            : String(payload.parent_id),
                };

                setForm(updatedForm);
                setOriginalForm(updatedForm);
                setIsEditing(false);
            } else {
                await createCategory(payload);

                toast.success('Tạo danh mục thành công');
                navigate('/admin/categories');
            }
        } catch (error) {
            console.error('Save category error:', error);

            if (error.response?.status === 409) {
                toast.error(
                    error.response?.data?.detail ||
                    'Slug danh mục đã tồn tại'
                );
            } else if (error.response?.status === 404) {
                toast.error(
                    error.response?.data?.detail ||
                    'Danh mục cha không tồn tại'
                );
            } else {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể lưu danh mục'
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="category-form-loading">
                Đang tải thông tin danh mục...
            </div>
        );
    }

    return (
        <div className="admin-category-form-page">
            <div className="category-form-heading">
                <div>
                    <h2>
                        {isEdit
                            ? isEditing
                                ? 'Chỉnh sửa danh mục'
                                : 'Chi tiết danh mục'
                            : 'Thêm danh mục'}
                    </h2>

                    <p>
                        {isEdit
                            ? isEditing
                                ? 'Cập nhật thông tin danh mục sản phẩm.'
                                : 'Xem thông tin chi tiết danh mục sản phẩm.'
                            : 'Tạo danh mục mới cho cửa hàng.'}
                    </p>
                </div>

                <Link
                    to="/admin/categories"
                    className="category-form-back"
                >
                    <ArrowLeft size={17} />
                    Quay lại
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="category-form">
                <div className="category-form-grid">
                    <div className="category-form-group">
                        <label htmlFor="name">
                            Tên danh mục <span>*</span>
                        </label>

                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Ví dụ: Laptop"
                            maxLength={100}
                            required
                            disabled={isEdit && !isEditing}
                        />
                    </div>

                    <div className="category-form-group">
                        <label htmlFor="slug">
                            Slug <span>*</span>
                        </label>

                        <input
                            id="slug"
                            name="slug"
                            type="text"
                            value={form.slug}
                            onChange={handleChange}
                            placeholder="Ví dụ: laptop"
                            maxLength={120}
                            required
                            disabled={isEdit && !isEditing}
                        />
                    </div>

                    <div className="category-form-group">
                        <label htmlFor="parent_id">Danh mục cha</label>

                        <select
                            id="parent_id"
                            name="parent_id"
                            value={form.parent_id}
                            onChange={handleChange}
                            disabled={isEdit && !isEditing}
                        >
                            <option value="">
                                Không có (Danh mục gốc)
                            </option>

                            {categories
                                .filter(
                                    (category) =>
                                        Number(category.id) !== Number(id)
                                )
                                .map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                        </select>

                        <small>
                            Chọn danh mục cha nếu đây là danh mục con.
                        </small>
                    </div>

                    <div className="category-form-group">
                        <label htmlFor="image_url">URL hình ảnh</label>

                        <input
                            id="image_url"
                            name="image_url"
                            type="url"
                            value={form.image_url}
                            onChange={handleChange}
                            placeholder="https://example.com/image.jpg"
                            maxLength={500}
                            disabled={isEdit && !isEditing}
                        />
                    </div>

                    <div className="category-form-group category-form-full">
                        <label htmlFor="description">Mô tả</label>

                        <textarea
                            id="description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Nhập mô tả danh mục..."
                            rows={5}
                            disabled={isEdit && !isEditing}
                        />
                    </div>
                </div>

                {form.image_url && (
                    <div className="category-image-preview">
                        <label>Xem trước hình ảnh</label>

                        <img
                            src={form.image_url}
                            alt="Category preview"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    </div>
                )}

                <div className="category-form-actions">
                    {isEdit ? (
                        isEditing ? (
                            <>
                                <button
                                    type="button"
                                    className="category-form-cancel"
                                    onClick={handleCancel}
                                    disabled={submitting}
                                >
                                    <X size={17} />
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="category-form-submit"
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
                                className="category-form-submit"
                                onClick={handleEdit}
                            >
                                <Pencil size={17} />
                                Chỉnh sửa
                            </button>
                        )
                    ) : (
                        <>
                            <Link
                                to="/admin/categories"
                                className="category-form-cancel"
                            >
                                Hủy
                            </Link>

                            <button
                                type="submit"
                                className="category-form-submit"
                                disabled={submitting}
                            >
                                <Save size={17} />
                                {submitting
                                    ? 'Đang lưu...'
                                    : 'Tạo danh mục'}
                            </button>
                        </>
                    )}
                </div>
            </form>
        </div>
    );
}

export default CategoryForm;
