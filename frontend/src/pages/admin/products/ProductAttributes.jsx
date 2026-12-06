
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import adminProductService from '../../../services/admin/adminProductService';
import './ProductAttributes.css';

function ProductAttributes({ productId }) {
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    attribute_name: '',
    attribute_value: '',
  };

  const [form, setForm] = useState(initialForm);

  const fetchAttributes = async () => {
    try {
      setLoading(true);

      const data =
        await adminProductService.getProductAttributes(productId);

      setAttributes(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể tải danh sách thuộc tính'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchAttributes();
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

    const payload = {
      attribute_name: form.attribute_name.trim(),
      attribute_value: form.attribute_value.trim(),
    };

    if (!payload.attribute_name || !payload.attribute_value) {
      toast.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await adminProductService.updateProductAttribute(
          productId,
          editingId,
          payload
        );

        toast.success('Cập nhật thuộc tính thành công');
      } else {
        await adminProductService.createProductAttribute(
          productId,
          payload
        );

        toast.success('Thêm thuộc tính thành công');
      }

      resetForm();
      await fetchAttributes();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể lưu thuộc tính'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (attribute) => {
    setEditingId(attribute.id);

    setForm({
      attribute_name: attribute.attribute_name,
      attribute_value: attribute.attribute_value,
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleDelete = async (attributeId) => {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa thuộc tính này?'
    );

    if (!confirmed) return;

    try {
      await adminProductService.deleteProductAttribute(
        productId,
        attributeId
      );

      toast.success('Xóa thuộc tính thành công');

      if (editingId === attributeId) {
        resetForm();
      }

      await fetchAttributes();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Không thể xóa thuộc tính'
      );
    }
  };

  if (loading) {
    return (
      <div className="product-attributes-loading">
        Đang tải thuộc tính...
      </div>
    );
  }

  return (
    <section className="product-attributes-section">
      <div className="product-attributes-heading">
        <div>
          <h2>Quản lý thuộc tính</h2>
          <p>Quản lý thông số kỹ thuật của sản phẩm</p>
        </div>

        <span>{attributes.length} thuộc tính</span>
      </div>

      <form
        className="product-attribute-form"
        onSubmit={handleSubmit}
      >
        <h3>
          {editingId
            ? 'Cập nhật thuộc tính'
            : 'Thêm thuộc tính mới'}
        </h3>

        <div className="product-attribute-form-row">
          <div className="product-attribute-form-group">
            <label>Tên thuộc tính *</label>

            <input
              type="text"
              name="attribute_name"
              value={form.attribute_name}
              onChange={handleChange}
              placeholder="Ví dụ: RAM, CPU, GPU..."
              maxLength={100}
              required
            />
          </div>

          <div className="product-attribute-form-group">
            <label>Giá trị *</label>

            <input
              type="text"
              name="attribute_value"
              value={form.attribute_value}
              onChange={handleChange}
              placeholder="Ví dụ: 16GB DDR5..."
              required
            />
          </div>
        </div>

        <div className="product-attribute-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? 'Đang lưu...'
              : editingId
                ? 'Cập nhật'
                : 'Thêm thuộc tính'}
          </button>

          {editingId && (
            <button
              type="button"
              className="product-attribute-cancel-btn"
              onClick={resetForm}
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      <div className="product-attributes-table-wrapper">
        <table className="product-attributes-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên thuộc tính</th>
              <th>Giá trị</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {attributes.length === 0 ? (
              <tr>
                <td colSpan="4" className="product-attributes-empty">
                  Sản phẩm chưa có thuộc tính nào.
                </td>
              </tr>
            ) : (
              attributes.map((attribute) => (
                <tr key={attribute.id}>
                  <td>{attribute.id}</td>
                  <td>{attribute.attribute_name}</td>
                  <td>{attribute.attribute_value}</td>
                  <td>
                    <div className="product-attribute-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(attribute)}
                      >
                        Sửa
                      </button>

                      <button
                        type="button"
                        className="product-attribute-delete"
                        onClick={() => handleDelete(attribute.id)}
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

export default ProductAttributes;
