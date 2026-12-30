import api from '../api';

const orderService = {
  createOrder: async (data, idempotencyKey) => {
  const response = await api.post('/orders', data, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
  return response.data;
},

  getOrders: async () => {
    const response = await api.get('/orders');
    return response.data;
  },

  getOrderDetail: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },

  getOrderHistory: async (orderId) => {
    const response = await api.get(`/orders/${orderId}/history`);
    return response.data;
  },

  cancelOrder: async (orderId) => {
    const response = await api.patch(`/orders/${orderId}/cancel`);
    return response.data;
  },

  getShipment: async (orderId) => {
    const response = await api.get(
      `/orders-shipment/${orderId}/shipment`
    );
    return response.data;
  },
};

export default orderService;