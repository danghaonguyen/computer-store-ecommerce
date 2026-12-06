
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import adminProductService from '../../../services/admin/adminProductService';
import './ProductImages.css';

function ProductImages({ productId }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [confirmDeleteImage, setConfirmDeleteImage] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const initialForm = {
    image_url: '',
    alt_text: '',
    is_primary: false,
    sort_order: 0,
  };

  const [form, setForm] = useState(initialForm);

  const fetchImages = async () => {
    try {
      setLoading(true);

      const data = await adminProductService.getProductImages(productId);
      setImages(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Không thể tải danh sách ảnh'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchImages();
    }
  }, [productId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.image_url.trim()) {
      toast.error('Vui lòng nhập URL hình ảnh');
      return;
    }

    const payload = {
      image_url: form.image_url.trim(),
      alt_text: form.alt_text.trim() || null,
      is_primary: form.is_primary,
      sort_order: Number(form.sort_order),
    };

    try {
      setSaving(true);

      if (editingId) {
        await adminProductService.updateProductImage(
          productId,
          editingId,
          payload
        );

        toast.success('Cập nhật ảnh thành công');
      } else {
        await adminProductService.createProductImage(
          productId,
          payload
        );

        toast.success('Thêm ảnh thành công');
      }

      resetForm();
      await fetchImages();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Thao tác thất bại'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (image) => {
    setEditingId(image.id);

    setForm({
      image_url: image.image_url,
      alt_text: image.alt_text || '',
      is_primary: image.is_primary,
      sort_order: image.sort_order,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetPrimary = async (imageId) => {
    try {
      await adminProductService.updateProductImage(
        productId,
        imageId,
        { is_primary: true }
      );

      toast.success('Đã đặt làm ảnh chính');
      await fetchImages();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Không thể đặt ảnh chính'
      );
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteImage || deleting) return;

    try {
      setDeleting(true);

      await adminProductService.deleteProductImage(
        productId,
        confirmDeleteImage.id
      );

      toast.success('Xóa ảnh thành công');

      if (editingId === confirmDeleteImage.id) {
        resetForm();
      }

      setConfirmDeleteImage(null);
      await fetchImages();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || 'Không thể xóa ảnh'
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="product-images-loading">Đang tải ảnh...</div>;
  }

  return (
    <section className="product-images-section">
      <div className="product-images-heading">
        <div>
          <h2>Quản lý hình ảnh</h2>
          <p>Thêm và quản lý hình ảnh của sản phẩm</p>
        </div>

        <span>{images.length} hình ảnh</span>
      </div>

      <form className="product-image-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Cập nhật hình ảnh' : 'Thêm hình ảnh mới'}</h3>

        <div className="product-image-form-group">
          <label>Image URL *</label>
          <input
            type="text"
            name="image_url"
            value={form.image_url}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            maxLength={500}
            required
          />
        </div>

        {form.image_url.trim() && (
          <div className="product-image-preview">
            <img
              src={form.image_url}
              alt={form.alt_text || 'Preview'}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              onLoad={(e) => {
                e.currentTarget.style.display = 'block';
              }}
            />
          </div>
        )}

        <div className="product-image-form-row">
          <div className="product-image-form-group">
            <label>Alt text</label>
            <input
              type="text"
              name="alt_text"
              value={form.alt_text}
              onChange={handleChange}
              placeholder="Mô tả hình ảnh"
              maxLength={255}
            />
          </div>

          <div className="product-image-form-group">
            <label>Thứ tự hiển thị</label>
            <input
              type="number"
              name="sort_order"
              value={form.sort_order}
              onChange={handleChange}
            />
          </div>
        </div>

        <label className="product-image-primary-checkbox">
          <input
            type="checkbox"
            name="is_primary"
            checked={form.is_primary}
            onChange={handleChange}
          />
          Đặt làm ảnh chính
        </label>

        <div className="product-image-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? 'Đang lưu...'
              : editingId
                ? 'Cập nhật ảnh'
                : 'Thêm ảnh'}
          </button>

          {editingId && (
            <button
              type="button"
              className="product-image-cancel-btn"
              onClick={resetForm}
            >
              Hủy chỉnh sửa
            </button>
          )}
        </div>
      </form>

      <div className="product-images-grid">
        {images.length === 0 ? (
          <p className="product-images-empty">
            Sản phẩm chưa có hình ảnh nào.
          </p>
        ) : (
          images.map((image) => (
            <div className="product-image-card" key={image.id}>
              <div className="product-image-card-preview">
                <img
                  src={image.image_url}
                  alt={image.alt_text || 'Product image'}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />

                {image.is_primary && (
                  <span className="product-image-primary-badge">
                    Ảnh chính
                  </span>
                )}
              </div>

              <div className="product-image-card-info">
                <p>
                  <strong>ID:</strong> {image.id}
                </p>

                <p>
                  <strong>Alt:</strong> {image.alt_text || 'Chưa có'}
                </p>

                <p>
                  <strong>Thứ tự:</strong> {image.sort_order}
                </p>
              </div>

              <div className="product-image-card-actions">
                <button
                  type="button"
                  onClick={() => handleEdit(image)}
                >
                  Sửa
                </button>

                {!image.is_primary && (
                  <button
                    type="button"
                    className="product-image-set-primary"
                    onClick={() => handleSetPrimary(image.id)}
                  >
                    Đặt ảnh chính
                  </button>
                )}

                <button
                  type="button"
                  className="product-image-delete"
                  onClick={() => setConfirmDeleteImage(image)}
                >
                  Xóa
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {confirmDeleteImage && (
        <div
          className="product-image-modal-overlay"
          onClick={() => {
            if (!deleting) setConfirmDeleteImage(null);
          }}
        >
          <div
            className="product-image-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-image-delete-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="product-image-delete-icon">
              !
            </div>

            <h3 id="product-image-delete-title">
              Xác nhận xóa hình ảnh
            </h3>

            <p>
              Bạn có chắc chắn muốn xóa hình ảnh này không?
              <br />
              <strong>Hành động này không thể hoàn tác.</strong>
            </p>

            <div className="product-image-delete-actions">
              <button
                type="button"
                className="product-image-delete-cancel"
                onClick={() => setConfirmDeleteImage(null)}
                disabled={deleting}
              >
                Hủy
              </button>

              <button
                type="button"
                className="product-image-delete-confirm"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Đang xóa...' : 'Xóa hình ảnh'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProductImages;
