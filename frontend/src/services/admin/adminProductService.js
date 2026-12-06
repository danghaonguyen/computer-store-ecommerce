import api from '../api';

// Product Management
const adminProductService = {
  getProducts: async () => {
    const response = await api.get('/admin/products');
    return response.data;
  },

  getProductDetail: async (productId) => {
    const response = await api.get(`/admin/products/${productId}`);
    return response.data;
  },

  createProduct: async (data) => {
    const response = await api.post('/admin/products', data);
    return response.data;
  },

  updateProduct: async (productId, data) => {
    const response = await api.patch(`/admin/products/${productId}`, data);
    return response.data;
  },

  updateProductStatus: async (productId, isActive) => {
    const response = await api.patch(
      `/admin/products/${productId}/status`,
      { is_active: isActive }
    );
    return response.data;
  },

  deleteProduct: async (productId) => {
    const response = await api.delete(`/admin/products/${productId}`);
    return response.data;
  },

  // Product Images

  getProductImages: async (productId) => {
    const response = await api.get(
      `/admin/products/${productId}/images`
    );
    return response.data;
  },

  getProductImageDetail: async (productId, imageId) => {
    const response = await api.get(
      `/admin/products/${productId}/images/${imageId}`
    );
    return response.data;
  },

  createProductImage: async (productId, data) => {
    const response = await api.post(
      `/admin/products/${productId}/images`,
      data
    );
    return response.data;
  },

  updateProductImage: async (productId, imageId, data) => {
    const response = await api.patch(
      `/admin/products/${productId}/images/${imageId}`,
      data
    );
    return response.data;
  },

  deleteProductImage: async (productId, imageId) => {
    const response = await api.delete(
      `/admin/products/${productId}/images/${imageId}`
    );
    return response.data;
  },


  // Product Attributes

  getProductAttributes: async (productId) => {
    const response = await api.get(
      `/admin/products/${productId}/attributes`
    );
    return response.data;
  },

  getProductAttributeDetail: async (productId, attributeId) => {
    const response = await api.get(
      `/admin/products/${productId}/attributes/${attributeId}`
    );
    return response.data;
  },

  createProductAttribute: async (productId, data) => {
    const response = await api.post(
      `/admin/products/${productId}/attributes`,
      data
    );
    return response.data;
  },

  updateProductAttribute: async (productId, attributeId, data) => {
    const response = await api.patch(
      `/admin/products/${productId}/attributes/${attributeId}`,
      data
    );
    return response.data;
  },

  deleteProductAttribute: async (productId, attributeId) => {
    const response = await api.delete(
      `/admin/products/${productId}/attributes/${attributeId}`
    );
    return response.data;
  },



  // Product Variants

  getProductVariants: async (productId) => {
    const response = await api.get(
      `/admin/products/${productId}/variants`
    );
    return response.data;
  },

  getProductVariantDetail: async (productId, variantId) => {
    const response = await api.get(
      `/admin/products/${productId}/variants/${variantId}`
    );
    return response.data;
  },

  createProductVariant: async (productId, data) => {
    const response = await api.post(
      `/admin/products/${productId}/variants`,
      data
    );
    return response.data;
  },

  updateProductVariant: async (productId, variantId, data) => {
    const response = await api.patch(
      `/admin/products/${productId}/variants/${variantId}`,
      data
    );
    return response.data;
  },

  updateProductVariantStatus: async (productId, variantId, isActive) => {
    const response = await api.patch(
      `/admin/products/${productId}/variants/${variantId}/status`,
      { is_active: isActive }
    );
    return response.data;
  },

  deleteProductVariant: async (productId, variantId) => {
    const response = await api.delete(
      `/admin/products/${productId}/variants/${variantId}`
    );
    return response.data;
  },



};

export default adminProductService;