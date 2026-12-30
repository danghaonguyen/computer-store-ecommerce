
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowRight,
  Trash2,
  Minus,
  Plus,
} from 'lucide-react';

import useCartStore from '../../../stores/cartStore';
import './Cart.css';

function Cart() {
  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const fetchCart = useCartStore((state) => state.fetchCart);

  const updateCartItem = useCartStore((state) => state.updateCartItem);
  const removeCartItem = useCartStore((state) => state.removeCartItem);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const items = cart?.items || [];

  const formatPrice = (price) => {
    if (price === null || price === undefined) {
      return 'Chưa cập nhật';
    }

    return `${Number(price).toLocaleString('vi-VN')} đ`;
  };

  const totalQuantity = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const subtotal = items.reduce(
    (total, item) =>
      total +
      Number(item.product_variant?.price || 0) *
        Number(item.quantity || 0),
    0
  );

  if (isLoading && !cart) {
    return (
      <div className="cart-page">
        <div className="cart-loading">
          <div className="cart-spinner" />
          <p>Đang tải giỏ hàng...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <span>Giỏ hàng</span>
        </div>

        <div className="cart-heading">
          <div>
            <span className="cart-eyebrow">MUA SẮM CỦA BẠN</span>
            <h1>Giỏ hàng</h1>
            <p>
              Kiểm tra các sản phẩm trong giỏ hàng và tiến hành thanh toán khi bạn sẵn sàng.
            </p>
          </div>

          <div className="cart-heading-count">
            <ShoppingBag size={19} />
            <span>
              {totalQuantity} sản phẩm
            </span>
          </div>
        </div>

        {!items.length ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={38} strokeWidth={1.5} />
            </div>

            <h2>Giỏ hàng đang trống</h2>
            <p>
              Bạn chưa thêm sản phẩm nào vào giỏ hàng.
              Hãy khám phá các sản phẩm và tìm cho mình món đồ yêu thích nhé.
            </p>

            <Link to="/products" className="cart-continue-button">
              Tiếp tục mua sắm
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="cart-items-section">
              <div className="cart-section-heading">
                <h2>Sản phẩm trong giỏ hàng</h2>
                <span>{items.length} sản phẩm</span>
              </div>

              <div className="cart-items">
                {items.map((item) => {
                  const variant = item.product_variant;
                  const product = variant?.product;

                  const productImage =
                    product?.images?.find((image) => image.is_primary) ||
                    product?.images?.[0];

                  return (
                    <article className="cart-item" key={item.id}>
                      <div className="cart-item-main">
                        <div className="cart-item-image">
                          {productImage?.image_url ? (
                            <img
                              src={productImage.image_url}
                              alt={
                                productImage.alt_text ||
                                product?.name ||
                                variant?.variant_name ||
                                'Sản phẩm'
                              }
                              onError={(event) => {
                                event.currentTarget.style.display = 'none';
                                event.currentTarget.nextElementSibling.style.display =
                                  'flex';
                              }}
                            />
                          ) : null}

                          <div
                            className="cart-item-image-placeholder"
                            style={{
                              display: productImage?.image_url
                                ? 'none'
                                : 'flex',
                            }}
                          >
                            <ShoppingBag
                              size={25}
                              strokeWidth={1.6}
                            />
                          </div>
                        </div>

                        <div className="cart-item-info">
                          <h3>
                            {variant?.variant_name || 'Phiên bản sản phẩm'}
                          </h3>

                          <p className="cart-item-sku">
                            Mã SKU: {variant?.sku || 'Không có'}
                          </p>

                          <p className="cart-item-unit-price">
                            Đơn giá: {formatPrice(variant?.price)}
                          </p>
                        </div>
                      </div>

                      <div className="cart-item-actions">
                        <div className="cart-item-quantity">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartItem(item.id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Giảm số lượng"
                          >
                            <Minus size={14} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateCartItem(item.id, item.quantity + 1)
                            }
                            aria-label="Tăng số lượng"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="cart-item-price">
                          {formatPrice(
                            Number(variant?.price || 0) * item.quantity
                          )}
                        </div>

                        <button
                          type="button"
                          className="cart-item-remove"
                          onClick={() => removeCartItem(item.id)}
                          aria-label="Xóa sản phẩm"
                          title="Xóa sản phẩm"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <Link to="/products" className="cart-back-to-shop">
                <ArrowRight size={16} />
                Tiếp tục mua sắm
              </Link>
            </section>

            <aside className="cart-summary">
              <div className="cart-summary-heading">
                <h2>Tóm tắt đơn hàng</h2>
                <span>{totalQuantity} sản phẩm</span>
              </div>

              <div className="cart-summary-details">
                <div className="cart-summary-row">
                  <span>Tạm tính</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>

                <div className="cart-summary-row">
                  <span>Phí vận chuyển</span>
                  <span className="cart-shipping-note">
                    Tính khi thanh toán
                  </span>
                </div>
              </div>

              <div className="cart-summary-divider" />

              <div className="cart-summary-total">
                <span>Tổng cộng</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <p className="cart-summary-note">
                Phí vận chuyển và các khoản phụ phí khác (nếu có) sẽ được tính trong quá trình thanh toán.
              </p>

              <Link to="/checkout?new=true" className="cart-checkout-button">
                Tiến hành thanh toán
                <ArrowRight size={18} />
              </Link>

              <div className="cart-secure-note">
                <span>🔒</span>
                Thanh toán an toàn
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
