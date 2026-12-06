import api from '../api';

const adminInventoryService = {
  getInventories: async () => {
    const response = await api.get('/admin/inventories');
    return response.data;
  },

  getInventoryDetail: async (inventoryId) => {
    const response = await api.get(`/admin/inventories/${inventoryId}`);
    return response.data;
  },

  createInventory: async (payload) => {
    const response = await api.post('/admin/inventories', payload);
    return response.data;
  },
};

export default adminInventoryService;