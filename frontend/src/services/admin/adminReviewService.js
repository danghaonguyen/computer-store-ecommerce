
import api from '../api';

const adminReviewService = {
    getReviews: async () => {
        const response = await api.get('/admin/reviews');
        return response.data;
    },

    getReviewDetail: async (reviewId) => {
        const response = await api.get(`/admin/reviews/${reviewId}`);
        return response.data;
    },

    deleteReview: async (reviewId) => {
        const response = await api.delete(`/admin/reviews/${reviewId}`);
        return response.data;
    }
};

export default adminReviewService;
