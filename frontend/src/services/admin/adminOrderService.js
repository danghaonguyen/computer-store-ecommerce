
import api from '../api';

const adminOrderService = {
  // GET /admin/orders
  getOrders: async () => {
    const response = await api.get('/admin/orders');
    return response.data;
  },

  // GET /admin/orders/{order_id}
  getOrderDetail: async (orderId) => {
    const response = await api.get(`/admin/orders/${orderId}`);
    return response.data;
  },

  // PATCH /admin/orders/{order_id}/status
  updateOrderStatus: async (orderId, payload) => {
    const response = await api.patch(
      `/admin/orders/${orderId}/status`,
      payload
    );
    return response.data;
  },

  // GET /admin/orders/{order_id}/history
  getOrderHistory: async (orderId) => {
    const response = await api.get(
      `/admin/orders/${orderId}/history`
    );
    return response.data;
  },
};

export default adminOrderService;
