
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import adminProductService from '../../../services/admin/adminProductService';
import './ProductVariants.css';

function ProductVariants({ productId }) {
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);

  const initialForm = {
    sku: '',
    variant_name: '',
    price: '',
    compare_at_price: '',
  };

  const [form, setForm] = useState(initialForm);

  const formatPrice = (price) => {
    if (price === null || price === undefined) return '—';

    return Number(price).toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND',
    });
  };

  const fetchVariants = async () => {
    try {
      setLoading(true);

      const data =
        await adminProductService.getProductVariants(productId);

      setVariants(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể tải danh sách phiên bản'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchVariants();
    }
  }, [productId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const price = Number(form.price);
    const compareAtPrice =
      form.compare_at_price.trim() === ''
        ? null
        : Number(form.compare_at_price);

    if (!form.variant_name.trim()) {
      toast.error('Vui lòng nhập tên phiên bản');
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      toast.error('Giá bán phải lớn hơn 0');
      return;
    }

    if (
      compareAtPrice !== null &&
      (!Number.isFinite(compareAtPrice) || compareAtPrice <= 0)
    ) {
      toast.error('Giá so sánh phải lớn hơn 0');
      return;
    }

    const payload = {
      sku: form.sku.trim() || null,
      variant_name: form.variant_name.trim(),
      price,
      compare_at_price: compareAtPrice,
    };

    try {
      setSaving(true);

      if (editingId) {
        await adminProductService.updateProductVariant(
          productId,
          editingId,
          payload
        );

        toast.success('Cập nhật phiên bản thành công');
      } else {
        await adminProductService.createProductVariant(
          productId,
          payload
        );

        toast.success('Thêm phiên bản thành công');
      }

      resetForm();
      await fetchVariants();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể lưu phiên bản sản phẩm'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (variant) => {
    setEditingId(variant.id);

    setForm({
      sku: variant.sku || '',
      variant_name: variant.variant_name,
      price: String(variant.price),
      compare_at_price:
        variant.compare_at_price === null
          ? ''
          : String(variant.compare_at_price),
    });

    setSelectedVariant(null);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleViewDetail = async (variantId) => {
    try {
      const data =
        await adminProductService.getProductVariantDetail(
          productId,
          variantId
        );

      setSelectedVariant(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể tải chi tiết phiên bản'
      );
    }
  };

  const handleToggleStatus = async (variant) => {
    try {
      await adminProductService.updateProductVariantStatus(
        productId,
        variant.id,
        !variant.is_active
      );

      toast.success(
        variant.is_active
          ? 'Đã ngừng hoạt động phiên bản'
          : 'Đã kích hoạt phiên bản'
      );

      await fetchVariants();

      if (selectedVariant?.id === variant.id) {
        setSelectedVariant((prev) => ({
          ...prev,
          is_active: !variant.is_active,
        }));
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể cập nhật trạng thái'
      );
    }
  };

  const handleDelete = async (variant) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa phiên bản "${variant.variant_name}"?`
    );

    if (!confirmed) return;

    try {
      await adminProductService.deleteProductVariant(
        productId,
        variant.id
      );

      toast.success('Xóa phiên bản thành công');

      if (editingId === variant.id) {
        resetForm();
      }

      if (selectedVariant?.id === variant.id) {
        setSelectedVariant(null);
      }

      await fetchVariants();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể xóa phiên bản'
      );
    }
  };

  if (loading) {
    return (
      <div className="product-variants-loading">
        Đang tải phiên bản sản phẩm...
      </div>
    );
  }

  return (
    <section className="product-variants-section">
      <div className="product-variants-heading">
        <div>
          <h2>Quản lý phiên bản</h2>
          <p>Quản lý SKU, giá bán và trạng thái sản phẩm</p>
        </div>

        <span>{variants.length} phiên bản</span>
      </div>

      <form
        className="product-variant-form"
        onSubmit={handleSubmit}
      >
        <h3>
          {editingId
            ? 'Cập nhật phiên bản'
            : 'Thêm phiên bản mới'}
        </h3>

        <div className="product-variant-form-row">
          <div className="product-variant-form-group">
            <label>Tên phiên bản *</label>

            <input
              type="text"
              name="variant_name"
              value={form.variant_name}
              onChange={handleChange}
              placeholder="Ví dụ: RAM 16GB, SSD 512GB"
              maxLength={150}
              required
            />
          </div>

          <div className="product-variant-form-group">
            <label>SKU</label>

            <input
              type="text"
              name="sku"
              value={form.sku}
              onChange={handleChange}
              placeholder="Nhập mã SKU"
              maxLength={100}
            />
          </div>
        </div>

        <div className="product-variant-form-row">
          <div className="product-variant-form-group">
            <label>Giá bán (VNĐ) *</label>

            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="Ví dụ: 1500000"
              min="0.01"
              step="any"
              required
            />
          </div>

          <div className="product-variant-form-group">
            <label>Giá so sánh (VNĐ)</label>

            <input
              type="number"
              name="compare_at_price"
              value={form.compare_at_price}
              onChange={handleChange}
              placeholder="Có thể để trống"
              min="0.01"
              step="any"
            />
          </div>
        </div>

        <div className="product-variant-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? 'Đang lưu...'
              : editingId
                ? 'Cập nhật phiên bản'
                : 'Thêm phiên bản'}
          </button>

          {editingId && (
            <button
              type="button"
              className="product-variant-cancel-btn"
              onClick={resetForm}
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      {selectedVariant && (
        <div className="product-variant-detail">
          <div className="product-variant-detail-heading">
            <h3>Chi tiết phiên bản</h3>

            <button
              type="button"
              onClick={() => setSelectedVariant(null)}
            >
              Đóng
            </button>
          </div>

          <p>
            <strong>ID:</strong> {selectedVariant.id}
          </p>

          <p>
            <strong>SKU:</strong> {selectedVariant.sku || '—'}
          </p>

          <p>
            <strong>Tên:</strong> {selectedVariant.variant_name}
          </p>

          <p>
            <strong>Giá bán:</strong>{' '}
            {formatPrice(selectedVariant.price)}
          </p>

          <p>
            <strong>Giá so sánh:</strong>{' '}
            {formatPrice(selectedVariant.compare_at_price)}
          </p>

          <p>
            <strong>Trạng thái:</strong>{' '}
            {selectedVariant.is_active
              ? 'Đang hoạt động'
              : 'Ngừng hoạt động'}
          </p>
        </div>
      )}

      <div className="product-variants-table-wrapper">
        <table className="product-variants-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>SKU</th>
              <th>Tên phiên bản</th>
              <th>Giá bán</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {variants.length === 0 ? (
              <tr>
                <td colSpan="6" className="product-variants-empty">
                  Sản phẩm chưa có phiên bản nào.
                </td>
              </tr>
            ) : (
              variants.map((variant) => (
                <tr key={variant.id}>
                  <td>{variant.id}</td>
                  <td>{variant.sku || '—'}</td>
                  <td>{variant.variant_name}</td>
                  <td>{formatPrice(variant.price)}</td>

                  <td>
                    <span
                      className={
                        variant.is_active
                          ? 'variant-status-active'
                          : 'variant-status-inactive'
                      }
                    >
                      {variant.is_active ? 'Hoạt động' : 'Ngừng'}
                    </span>
                  </td>

                  <td>
                    <div className="product-variant-actions">
                      <button
                        type="button"
                        onClick={() => handleViewDetail(variant.id)}
                      >
                        Xem
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEdit(variant)}
                      >
                        Sửa
                      </button>

                      <button
                        type="button"
                        className="product-variant-status-btn"
                        onClick={() => handleToggleStatus(variant)}
                      >
                        {variant.is_active ? 'Tắt' : 'Bật'}
                      </button>

                      <button
                        type="button"
                        className="product-variant-delete"
                        onClick={() => handleDelete(variant)}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ProductVariants;
