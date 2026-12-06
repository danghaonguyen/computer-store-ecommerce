
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Eye,
  Trash2,
  Package,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
  Power,
} from 'lucide-react';
import toast from 'react-hot-toast';

import adminProductService from '../../../services/admin/adminProductService';
import './Products.css';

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

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, 5, '...', totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [
      1,
      '...',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    '...',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    '...',
    totalPages,
  ];
}

function Products() {
  const [products, setProducts] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Status confirmation modal
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusProduct, setStatusProduct] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const data = await adminProductService.getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) return products;

    return products.filter((product) =>
      [
        product.name,
        product.slug,
        String(product.id),
      ].some((value) =>
        value?.toLowerCase().includes(normalizedKeyword)
      )
    );
  }, [products, keyword]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(
    startIndex + pageSize,
    filteredProducts.length
  );

  const displayedProducts = filteredProducts.slice(
    startIndex,
    endIndex
  );

  const pageNumbers = getPageNumbers(
    safeCurrentPage,
    totalPages
  );

  const handleKeywordChange = (event) => {
    setKeyword(event.target.value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (event) => {
    setPageSize(Number(event.target.value));
    setCurrentPage(1);
  };

  // Mở modal xác nhận thay đổi trạng thái
  const openStatusModal = (product) => {
    if (processingId !== null || deleting) return;

    setStatusProduct(product);
    setShowStatusModal(true);
  };

  // Đóng modal xác nhận trạng thái
  const closeStatusModal = () => {
    if (updatingStatus) return;

    setShowStatusModal(false);
    setStatusProduct(null);
  };

  // Xác nhận bật / tắt trạng thái
  const handleToggleStatus = async () => {
    if (!statusProduct || updatingStatus) return;

    const nextStatus = !statusProduct.is_active;

    try {
      setUpdatingStatus(true);
      setProcessingId(statusProduct.id);

      await adminProductService.updateProductStatus(
        statusProduct.id,
        nextStatus
      );

      setProducts((prev) =>
        prev.map((product) =>
          product.id === statusProduct.id
            ? { ...product, is_active: nextStatus }
            : product
        )
      );

      toast.success(
        nextStatus
          ? 'Kích hoạt sản phẩm thành công'
          : 'Ngừng hoạt động sản phẩm thành công'
      );

      setShowStatusModal(false);
      setStatusProduct(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingStatus(false);
      setProcessingId(null);
    }
  };

  // Mở modal xác nhận xóa
  const openDeleteModal = (product) => {
    if (processingId !== null || deleting) return;

    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  // Đóng modal xác nhận xóa
  const closeDeleteModal = () => {
    if (deleting) return;

    setShowDeleteModal(false);
    setSelectedProduct(null);
  };

  // Xác nhận xóa sản phẩm
  const handleDelete = async () => {
    if (!selectedProduct) return;

    try {
      setDeleting(true);

      await adminProductService.deleteProduct(selectedProduct.id);

      setProducts((prev) =>
        prev.filter((product) => product.id !== selectedProduct.id)
      );

      toast.success('Xóa sản phẩm thành công.');

      setShowDeleteModal(false);
      setSelectedProduct(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const isStatusActive = statusProduct?.is_active;
  const statusActionLabel = isStatusActive
    ? 'Ngừng hoạt động'
    : 'Kích hoạt';

  return (
    <div className="admin-products">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý sản phẩm</h1>
          <p>Quản lý danh sách sản phẩm trong hệ thống.</p>
        </div>

        <Link to="/admin/products/new" className="admin-primary-button">
          <Plus size={17} />
          Thêm sản phẩm
        </Link>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Tìm theo tên, slug hoặc ID..."
            value={keyword}
            onChange={handleKeywordChange}
          />
        </div>

        <button
          type="button"
          className="products-refresh-button"
          onClick={fetchProducts}
          disabled={loading || processingId !== null}
          title="Tải lại danh sách"
        >
          <RefreshCw
            size={17}
            className={loading ? 'products-refresh-icon-loading' : ''}
          />
          <span>Làm mới</span>
        </button>
      </div>

      <div className="products-summary">
        <div className="products-summary-icon">
          <Package size={19} />
        </div>

        <div className="products-summary-content">
          <span className="products-summary-label">
            Tổng số sản phẩm
          </span>
          <strong>{products.length}</strong>
        </div>

        <div className="products-summary-divider" />

        <div className="products-summary-content">
          <span className="products-summary-label">
            Kết quả tìm kiếm
          </span>
          <strong>{filteredProducts.length}</strong>
        </div>
      </div>

      <div className="products-table-container">
        {loading ? (
          <div className="products-state">
            Đang tải danh sách sản phẩm...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-state">
            <Search size={28} />
            <strong>Không tìm thấy sản phẩm</strong>
            <span>
              Thử thay đổi từ khóa tìm kiếm để xem kết quả khác.
            </span>
          </div>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Sản phẩm</th>
                <th>Giá cơ bản</th>
                <th>Danh mục</th>
                <th>Thương hiệu</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {displayedProducts.map((product) => (
                <tr key={product.id}>
                  <td className="product-id">
                    {product.id}
                  </td>

                  <td>
                    <div className="product-name-cell">
                      <strong>{product.name}</strong>
                      <span>{product.slug}</span>
                    </div>
                  </td>

                  <td className="product-price">
                    {formatPrice(product.base_price)}
                  </td>

                  <td>{product.category_id}</td>
                  <td>{product.brand_id}</td>

                  <td>
                    <span
                      className={`product-status ${
                        product.is_active ? 'active' : 'inactive'
                      }`}
                    >
                      {product.is_active
                        ? 'Đang hoạt động'
                        : 'Ngừng hoạt động'}
                    </span>
                  </td>

                  <td>
                    <div className="product-actions">
                      <Link
                        to={`/admin/products/${product.id}`}
                        className="product-action view"
                        title="Xem chi tiết"
                        aria-label="Xem chi tiết"
                      >
                        <Eye size={17} />
                      </Link>

                      <button
                        type="button"
                        className={`product-action toggle ${
                          product.is_active ? 'is-active' : 'is-inactive'
                        }`}
                        title={
                          product.is_active
                            ? 'Ngừng hoạt động'
                            : 'Kích hoạt'
                        }
                        aria-label={
                          product.is_active
                            ? 'Ngừng hoạt động sản phẩm'
                            : 'Kích hoạt sản phẩm'
                        }
                        disabled={
                          processingId !== null ||
                          deleting
                        }
                        onClick={() => openStatusModal(product)}
                      >
                        <Power size={17} />
                      </button>

                      <button
                        type="button"
                        className="product-action delete"
                        title="Xóa sản phẩm"
                        aria-label="Xóa sản phẩm"
                        disabled={
                          processingId !== null || deleting
                        }
                        onClick={() => openDeleteModal(product)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && filteredProducts.length > 0 && (
        <div className="products-pagination">
          <div className="products-pagination-info">
            <label htmlFor="products-page-size">
              Hiển thị
            </label>

            <select
              id="products-page-size"
              value={pageSize}
              onChange={handlePageSizeChange}
              aria-label="Số sản phẩm mỗi trang"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>

            <span>sản phẩm / trang</span>
          </div>

          <div className="products-pagination-controls">
            <span className="products-pagination-count">
              Đang xem <strong>{startIndex + 1}–{endIndex}</strong>
              {' '}trong <strong>{filteredProducts.length}</strong>
              {' '}sản phẩm
            </span>

            <div className="products-pagination-pages">
              <button
                type="button"
                className="products-page-button"
                onClick={() => setCurrentPage(safeCurrentPage - 1)}
                disabled={safeCurrentPage === 1}
                aria-label="Trang trước"
              >
                <ChevronLeft size={17} />
              </button>

              {pageNumbers.map((page, index) =>
                page === '...' ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="products-page-ellipsis"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    className={`products-page-button ${
                      safeCurrentPage === page ? 'active' : ''
                    }`}
                    onClick={() => setCurrentPage(page)}
                    aria-label={`Trang ${page}`}
                    aria-current={
                      safeCurrentPage === page ? 'page' : undefined
                    }
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                className="products-page-button"
                onClick={() => setCurrentPage(safeCurrentPage + 1)}
                disabled={safeCurrentPage === totalPages}
                aria-label="Trang sau"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS CONFIRMATION MODAL */}
      {showStatusModal && statusProduct && (
        <div
          className="product-status-overlay"
          onClick={closeStatusModal}
        >
          <div
            className="product-status-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="product-status-close"
              onClick={closeStatusModal}
              disabled={updatingStatus}
              aria-label="Đóng"
            >
              <X size={19} />
            </button>

            <div className="product-status-icon">
              <AlertTriangle size={25} />
            </div>

            <h3>
              Xác nhận {statusActionLabel.toLowerCase()} sản phẩm
            </h3>

            <p>
              Bạn có chắc chắn muốn{' '}
              <strong>{statusActionLabel.toLowerCase()}</strong> sản phẩm{' '}
              <strong>{statusProduct.name}</strong>?
            </p>

            <p className="product-status-warning">
              {isStatusActive
                ? 'Sản phẩm sẽ không còn được hiển thị để khách hàng mua sắm sau khi ngừng hoạt động.'
                : 'Sản phẩm sẽ được kích hoạt và có thể hiển thị cho khách hàng mua sắm.'}
            </p>

            <div className="product-status-actions">
              <button
                type="button"
                className="product-status-cancel"
                onClick={closeStatusModal}
                disabled={updatingStatus}
              >
                Hủy
              </button>

              <button
                type="button"
                className={`product-status-confirm ${
                  isStatusActive ? 'deactivate' : 'activate'
                }`}
                onClick={handleToggleStatus}
                disabled={updatingStatus}
              >
                <Power size={16} />
                {updatingStatus
                  ? 'Đang cập nhật...'
                  : statusActionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && selectedProduct && (
        <div
          className="product-delete-overlay"
          onClick={closeDeleteModal}
        >
          <div
            className="product-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="product-delete-close"
              onClick={closeDeleteModal}
              disabled={deleting}
              aria-label="Đóng"
            >
              <X size={19} />
            </button>

            <div className="product-delete-icon">
              <AlertTriangle size={25} />
            </div>

            <h3>Xác nhận xóa sản phẩm</h3>

            <p>
              Bạn có chắc chắn muốn xóa sản phẩm{' '}
              <strong>{selectedProduct.name}</strong>?
            </p>

            <p className="product-delete-warning">
              Hành động này không thể hoàn tác. Nếu sản phẩm đang
              được sử dụng trong đơn hàng hoặc các dữ liệu liên quan,
              hệ thống có thể không cho phép xóa.
            </p>

            <div className="product-delete-actions">
              <button
                type="button"
                className="product-delete-cancel"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                Hủy
              </button>

              <button
                type="button"
                className="product-delete-confirm"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Trash2 size={16} />
                {deleting ? 'Đang xóa...' : 'Xóa sản phẩm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
