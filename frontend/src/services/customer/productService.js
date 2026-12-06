
import api from '../api';

// Customer
const productService = {
  // Get all active products
  getProducts: async () => {
    const response = await api.get('/catalog/products');
    return response.data;
  },

  // Get product detail
  getProductDetail: async (productId) => {
    const response = await api.get(`/catalog/products/${productId}`);
    return response.data;
  },
};




// Admin

export default productService;
