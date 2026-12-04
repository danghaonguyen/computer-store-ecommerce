
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import useCartStore from '../../stores/cartStore';
import './Cart.css';

function Cart() {
  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const fetchCart = useCartStore((state) => state.fetchCart);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

  return (
    <div className="cart-page">
      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Shopping Cart</span>
      </div>

      <h1>Shopping Cart</h1>

      {isLoading ? (
        <p>Loading cart...</p>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {!cart?.items?.length ? (
              <p>Your cart is empty.</p>
            ) : (
              cart.items.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div className="cart-item-info">
                    <h3>{item.product_variant.variant_name}</h3>

                    <p>
                      SKU: {item.product_variant.sku}
                    </p>

                    <p>
                      Price: {formatPrice(item.product_variant.price)}
                    </p>

                    <p>Quantity: {item.quantity}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
