
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Info,
  Image,
  Boxes,
  SlidersHorizontal,
  Save,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

import adminProductService from '../../../services/admin/adminProductService';
import { getCategories } from '../../../services/admin/adminCategoryService';
import { getBrands } from '../../../services/admin/adminBrandService';

import './ProductDetail.css';

import ProductImages from './ProductImages';
import ProductAttributes from './ProductAttributes';
import ProductVariants from './ProductVariants';

function formatPrice(price) {
  return Number(price).toLocaleString('vi-VN', {
    style: 'currency',
    currency: 'VND',
  });
}

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === 'string') return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ');
  }

  return 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

function ProductDetail() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('detail');
  const [isEditing, setIsEditing] = useState(false);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    category_id: '',
    brand_id: '',
    base_price: '',
  });

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [editLoading, setEditLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchProduct = async () => {
    try {
      const data = await adminProductService.getProductDetail(id);
      setProduct(data);
      return data;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return null;
    }
  };

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      await fetchProduct();
      setLoading(false);
    };

    loadProduct();
  }, [id]);

  const fillForm = (data) => {
    setForm({
      name: data.name ?? '',
      slug: data.slug ?? '',
      description: data.description ?? '',
      category_id: String(data.category_id ?? ''),
      brand_id: String(data.brand_id ?? ''),
      base_price: String(data.base_price ?? ''),
    });
  };

  const handleStartEdit = async () => {
    if (!product) return;

    try {
      setEditLoading(true);

      const [categoryData, brandData] = await Promise.all([
        getCategories(),
        getBrands(),
      ]);

      setCategories(categoryData);
      setBrands(brandData);

      fillForm(product);
      setIsEditing(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setEditLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleCancelEdit = () => {
    fillForm(product);
    setIsEditing(false);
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

      await adminProductService.updateProduct(id, payload);

      toast.success('Cập nhật sản phẩm thành công.');

      const updatedProduct = await fetchProduct();

      if (updatedProduct) {
        fillForm(updatedProduct);
        setIsEditing(false);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTabChange = (tabId) => {
    if (isEditing) {
      handleCancelEdit();
    }

    setActiveTab(tabId);
  };

  const tabs = [
    {
      id: 'detail',
      label: 'Chi tiết',
      icon: Info,
    },
    {
      id: 'images',
      label: 'Hình ảnh',
      icon: Image,
    },
    {
      id: 'variants',
      label: 'Biến thể',
      icon: Boxes,
    },
    {
      id: 'attributes',
      label: 'Thuộc tính',
      icon: SlidersHorizontal,
    },
  ];

  if (loading) {
    return (
      <div className="admin-product-detail-page">
        <div className="admin-product-detail-state">
          Đang tải thông tin sản phẩm...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="admin-product-detail-page">
        <div className="admin-product-detail-state">
          <p>Không tìm thấy sản phẩm.</p>

          <Link to="/admin/products" className="product-detail-back">
            <ArrowLeft size={16} />
            Quay lại danh sách
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-product-detail-page">
      {/* PAGE HEADING */}
      <div className="admin-page-heading">
        <div>
          <Link to="/admin/products" className="product-detail-back">
            <ArrowLeft size={16} />
            Quay lại danh sách
          </Link>

          <h1>Chi tiết sản phẩm</h1>
          <p>Thông tin quản lý sản phẩm {product.id}.</p>
        </div>
      </div>

      {/* PRODUCT TABS */}
      <div className="product-detail-tabs">
        <div className="product-detail-tab-list" role="tablist">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`product-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`product-panel-${tab.id}`}
                className={`product-detail-tab ${
                  isActive ? 'active' : ''
                }`}
                onClick={() => handleTabChange(tab.id)}
              >
                <Icon size={17} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          className="product-detail-tab-content"
          role="tabpanel"
          id={`product-panel-${activeTab}`}
          aria-labelledby={`product-tab-${activeTab}`}
        >
          {/* TAB 1: DETAIL */}
          {activeTab === 'detail' && (
            <div className="admin-product-detail-card">
              {isEditing ? (
                <form
                  className="product-detail-edit-form"
                  onSubmit={handleSubmit}
                  autoComplete="off"
                >
                  <div className="admin-product-detail-heading">
                    <div className="product-detail-title">
                      <h2>Chỉnh sửa sản phẩm</h2>
                      <span>Mã sản phẩm: {product.id}</span>
                    </div>

                    <span className="product-detail-edit-badge">
                      Chế độ chỉnh sửa
                    </span>
                  </div>

                  <div className="product-detail-edit-grid">
                    <div className="product-detail-edit-field">
                      <label htmlFor="edit-name">
                        Tên sản phẩm *
                      </label>
                      <input
                        id="edit-name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        maxLength={255}
                        required
                      />
                    </div>

                    <div className="product-detail-edit-field">
                      <label htmlFor="edit-slug">Slug *</label>
                      <input
                        id="edit-slug"
                        name="slug"
                        value={form.slug}
                        onChange={handleChange}
                        maxLength={200}
                        required
                      />
                    </div>

                    <div className="product-detail-edit-field">
                      <label htmlFor="edit-category">
                        Danh mục *
                      </label>
                      <select
                        id="edit-category"
                        name="category_id"
                        value={form.category_id}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Chọn danh mục</option>

                        {categories.map((category) => (
                          <option
                            key={category.id}
                            value={category.id}
                          >
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="product-detail-edit-field">
                      <label htmlFor="edit-brand">
                        Thương hiệu *
                      </label>
                      <select
                        id="edit-brand"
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

                    <div className="product-detail-edit-field">
                      <label htmlFor="edit-base-price">
                        Giá cơ bản (VND) *
                      </label>
                      <input
                        id="edit-base-price"
                        name="base_price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.base_price}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="product-detail-edit-description">
                    <label htmlFor="edit-description">
                      Mô tả sản phẩm
                    </label>
                    <textarea
                      id="edit-description"
                      name="description"
                      rows={6}
                      value={form.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="product-detail-edit-actions">
                    <button
                      type="button"
                      className="product-detail-cancel-button"
                      onClick={handleCancelEdit}
                      disabled={submitting}
                    >
                      <X size={16} />
                      Hủy
                    </button>

                    <button
                      type="submit"
                      className="product-detail-save-button"
                      disabled={submitting}
                    >
                      <Save size={16} />
                      {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* DETAIL CARD HEADING */}
                  <div className="admin-product-detail-heading">
                    <div className="product-detail-title">
                      <h2>{product.name}</h2>
                      <span>Mã sản phẩm: {product.id}</span>
                    </div>

                    <div className="product-detail-heading-actions">
                      <span
                        className={`product-detail-status ${
                          product.is_active ? 'active' : 'inactive'
                        }`}
                      >
                        {product.is_active
                          ? 'Đang hoạt động'
                          : 'Đã tắt'}
                      </span>

                      <button
                        type="button"
                        className="admin-primary-button"
                        onClick={handleStartEdit}
                        disabled={editLoading}
                      >
                        <Pencil size={16} />
                        {editLoading ? 'Đang tải...' : 'Chỉnh sửa'}
                      </button>
                    </div>
                  </div>

                  {/* PRODUCT INFORMATION */}
                  <div className="admin-product-detail-grid">
                    <div className="product-detail-field">
                      <span>Tên sản phẩm</span>
                      <strong>{product.name}</strong>
                    </div>

                    <div className="product-detail-field">
                      <span>Slug</span>
                      <strong>{product.slug}</strong>
                    </div>

                    <div className="product-detail-field">
                      <span>Danh mục</span>
                      <strong>{product.category?.name || '—'}</strong>
                    </div>

                    <div className="product-detail-field">
                      <span>Thương hiệu</span>
                      <strong>{product.brand?.name || '—'}</strong>
                    </div>

                    <div className="product-detail-field">
                      <span>Giá cơ bản</span>
                      <strong className="product-detail-price">
                        {formatPrice(product.base_price)}
                      </strong>
                    </div>

                    <div className="product-detail-field">
                      <span>Trạng thái</span>
                      <strong>
                        {product.is_active
                          ? 'Đang hoạt động'
                          : 'Đã tắt'}
                      </strong>
                    </div>

                    <div className="product-detail-field">
                      <span>Ngày tạo</span>
                      <strong>
                        {product.created_at
                          ? new Date(
                              product.created_at
                            ).toLocaleString('vi-VN')
                          : '—'}
                      </strong>
                    </div>

                    <div className="product-detail-field">
                      <span>Cập nhật lần cuối</span>
                      <strong>
                        {product.updated_at
                          ? new Date(
                              product.updated_at
                            ).toLocaleString('vi-VN')
                          : '—'}
                      </strong>
                    </div>
                  </div>

                  {/* PRODUCT DESCRIPTION */}
                  <div className="product-detail-description">
                    <span>Mô tả sản phẩm</span>
                    <p>
                      {product.description || 'Chưa có mô tả.'}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: IMAGES */}
          {activeTab === 'images' && (
            <ProductImages productId={product.id} />
          )}

          {/* TAB 3: VARIANTS */}
          {activeTab === 'variants' && (
            <ProductVariants productId={product.id} />
          )}

          {/* TAB 4: ATTRIBUTES */}
          {activeTab === 'attributes' && (
            <ProductAttributes productId={product.id} />
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
