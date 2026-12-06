
import api from '../api'

const validateCoupon = async (payload) => {
    const response = await api.post('/coupons/validate', payload)
    return response.data
}

export {
    validateCoupon
}
