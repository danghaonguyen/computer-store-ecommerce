
import api from '../api';

const adminPaymentService = {
    getPayments: async (paymentStatus = null) => {
        const params = paymentStatus
            ? { payment_status: paymentStatus }
            : {};

        const response = await api.get('/admin/payments', { params });
        return response.data;
    },

    getPaymentDetail: async (paymentId) => {
        const response = await api.get(`/admin/payments/${paymentId}`);
        return response.data;
    }
};

export default adminPaymentService;
