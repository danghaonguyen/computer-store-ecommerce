
import api from '../api';

const adminCouponService = {
    // Get all coupons
    getCoupons: async () => {
        const response = await api.get('/admin/coupons');
        return response.data;
    },

    // Get coupon detail
    getCouponDetail: async (couponId) => {
        const response = await api.get(`/admin/coupons/${couponId}`);
        return response.data;
    },

    // Create coupon
    createCoupon: async (data) => {
        const response = await api.post('/admin/coupons', data);
        return response.data;
    },

    // Update coupon
    updateCoupon: async (couponId, data) => {
        const response = await api.patch(`/admin/coupons/${couponId}`, data);
        return response.data;
    },

    // Update coupon status
    updateCouponStatus: async (couponId, isActive) => {
        const response = await api.patch(
            `/admin/coupons/${couponId}/status`,
            { is_active: isActive }
        );
        return response.data;
    }
};

export default adminCouponService;
