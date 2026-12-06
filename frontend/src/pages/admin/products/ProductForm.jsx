
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';

import adminProductService from '../../../services/admin/adminProductService';
import { getCategories } from '../../../services/admin/adminCategoryService';
import { getBrands } from '../../../services/admin/adminBrandService';
import './ProductForm.css';

const initialForm = {
  name: '',
  slug: '',
  description: '',
  category_id: '',
  brand_id: '',
  base_price: '',
};

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === 'string') return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ');
  }

  return 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [categoryData, brandData] = await Promise.all([
          getCategories(),
          getBrands(),
        ]);

        setCategories(categoryData);
        setBrands(brandData);

        if (isEdit) {
          const product = await adminProductService.getProductDetail(id);

          setForm({
            name: product.name ?? '',
            slug: product.slug ?? '',
            description: product.description ?? '',
            category_id: String(product.category_id ?? ''),
            brand_id: String(product.brand_id ?? ''),
            base_price: String(product.base_price ?? ''),
          });
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, isEdit]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      category_id: Number(form.category_id),
      brand_id: Number(form.brand_id),
      base_price: Number(form.base_price),
    };

    if (
      !payload.name ||
      !payload.slug ||
      !payload.category_id ||
      !payload.brand_id ||
      !payload.base_price
    ) {
      toast.error('Vui lòng điền đầy đủ các trường bắt buộc.');
      return;
    }

    if (
      payload.base_price <= 0 ||
      !Number.isFinite(payload.base_price)
    ) {
      toast.error('Giá sản phẩm phải lớn hơn 0.');
      return;
    }

    try {
      setSubmitting(true);

      if (isEdit) {
        await adminProductService.updateProduct(id, payload);
        toast.success('Cập nhật sản phẩm thành công.');
      } else {
        await adminProductService.createProduct(payload);
        toast.success('Tạo sản phẩm thành công.');
      }

      navigate('/admin/products');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="product-form-state">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="admin-product-form-page">
      <div className="admin-page-heading">
        <div>
          <Link
            to="/admin/products"
            className="product-form-back"
            aria-label="Quay lại danh sách sản phẩm"
          >
            <ArrowLeft size={16} />
            Quay lại danh sách
          </Link>

          <h1>{isEdit ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

          <p>
            {isEdit
              ? 'Cập nhật thông tin sản phẩm.'
              : 'Nhập thông tin để tạo sản phẩm mới.'}
          </p>
        </div>
      </div>

      <form
        className="product-form-card"
        onSubmit={handleSubmit}
        autoComplete="off"
      >
        <div className="product-form-section">
          <h2>Thông tin cơ bản</h2>

          <div className="product-form-grid">
            <div className="product-form-field">
              <label htmlFor="name">Tên sản phẩm *</label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                maxLength={255}
                placeholder="Nhập tên sản phẩm"
                required
              />
            </div>

            <div className="product-form-field">
              <label htmlFor="slug">Slug *</label>
              <input
                id="slug"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                maxLength={200}
                placeholder="ten-san-pham"
                required
              />
            </div>

            <div className="product-form-field">
              <label htmlFor="category_id">Danh mục *</label>
              <select
                id="category_id"
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                required
              >
                <option value="">Chọn danh mục</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="product-form-field">
              <label htmlFor="brand_id">Thương hiệu *</label>
              <select
                id="brand_id"
                name="brand_id"
                value={form.brand_id}
                onChange={handleChange}
                required
              >
                <option value="">Chọn thương hiệu</option>

                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="product-form-field">
              <label htmlFor="base_price">Giá cơ bản (VND) *</label>
              <input
                id="base_price"
                name="base_price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.base_price}
                onChange={handleChange}
                placeholder="Ví dụ: 15000000"
                required
              />
            </div>
          </div>
        </div>

        <div className="product-form-section">
          <h2>Mô tả sản phẩm</h2>

          <div className="product-form-field">
            <label htmlFor="description">Mô tả</label>
            <textarea
              id="description"
              name="description"
              rows={6}
              value={form.description}
              onChange={handleChange}
              placeholder="Nhập mô tả sản phẩm..."
            />
          </div>
        </div>

        <div className="product-form-actions">
          <Link to="/admin/products" className="product-form-cancel">
            Hủy
          </Link>

          <button
            type="submit"
            className="admin-primary-button"
            disabled={submitting}
          >
            <Save size={17} />

            {submitting
              ? 'Đang lưu...'
              : isEdit
                ? 'Lưu thay đổi'
                : 'Tạo sản phẩm'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;
