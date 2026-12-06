
import { create } from 'zustand';
import cartService from '../services/customer/cartService';

const useCartStore = create((set) => ({
  cart: null,
  isLoading: false,

  // Get cart
  fetchCart: async () => {
    set({ isLoading: true });

    try {
      const cart = await cartService.getCart();
      set({ cart });
    } finally {
      set({ isLoading: false });
    }
  },

  // Add item to cart
  addToCart: async (productVariantId, quantity = 1) => {
    const cart = await cartService.addCartItem({
      product_variant_id: productVariantId,
      quantity,
    });

    set({ cart });
    return cart;
  },

  // Update item quantity
  updateCartItem: async (itemId, quantity) => {
    await cartService.updateCartItem(itemId, { quantity });
    await useCartStore.getState().fetchCart();
  },

  // Remove item
  removeCartItem: async (itemId) => {
    await cartService.removeCartItem(itemId);
    await useCartStore.getState().fetchCart();
  },
}));

export default useCartStore;
