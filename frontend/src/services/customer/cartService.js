
import api from '../api';

const cartService = {
  // Get current user's cart
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data;
  },

  // Add product variant to cart
  addCartItem: async (data) => {
    const response = await api.post('/cart/items', data);
    return response.data;
  },

  // Update cart item quantity
  updateCartItem: async (itemId, data) => {
    const response = await api.patch(`/cart/items/${itemId}`, data);
    return response.data;
  },

  // Remove cart item
  removeCartItem: async (itemId) => {
    const response = await api.delete(`/cart/items/${itemId}`);
    return response.data;
  },
};

export default cartService;
