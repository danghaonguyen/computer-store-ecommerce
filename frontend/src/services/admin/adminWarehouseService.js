
import api from '../api';

const adminWarehouseService = {
    getWarehouses: async () => {
        const response = await api.get('/admin/warehouses');
        return response.data;
    },

    getWarehouseDetail: async (warehouseId) => {
        const response = await api.get(`/admin/warehouses/${warehouseId}`);
        return response.data;
    },

    createWarehouse: async (payload) => {
        const response = await api.post('/admin/warehouses', payload);
        return response.data;
    },

    updateWarehouse: async (warehouseId, payload) => {
        const response = await api.patch(
            `/admin/warehouses/${warehouseId}`,
            payload
        );
        return response.data;
    },

    updateWarehouseStatus: async (warehouseId, payload) => {
        const response = await api.patch(
            `/admin/warehouses/${warehouseId}/status`,
            payload
        );
        return response.data;
    },

    deleteWarehouse: async (warehouseId) => {
        const response = await api.delete(`/admin/warehouses/${warehouseId}`);
        return response.data;
    },
};

export default adminWarehouseService;
