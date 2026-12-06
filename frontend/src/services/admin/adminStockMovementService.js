import api from '../api';

const adminStockMovementService = {
    getStockMovements: async () => {
        const response = await api.get('/admin/stock-movements');
        return response.data;
    },

    getStockMovementDetail: async (id) => {
        const response = await api.get(`/admin/stock-movements/${id}`);
        return response.data;
    },

    createStockMovement: async (payload) => {
        const response = await api.post('/admin/stock-movements', payload);
        return response.data;
    },
};

export default adminStockMovementService;