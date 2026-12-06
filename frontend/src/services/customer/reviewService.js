
import api from '../api'

const createReview = async (payload) => {
    const response = await api.post('/reviews', payload)
    return response.data
}

const getProductReviews = async (productId) => {
    const response = await api.get(`/product/${productId}/reviews`)
    return response.data
}

const getMyReviews = async () => {
    const response = await api.get('/reviews/me')
    return response.data
}

const updateReview = async (reviewId, payload) => {
    const response = await api.put(`/reviews/${reviewId}`, payload)
    return response.data
}

const deleteReview = async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`)
    return response.data
}

export {
    createReview,
    getProductReviews,
    getMyReviews,
    updateReview,
    deleteReview
}
