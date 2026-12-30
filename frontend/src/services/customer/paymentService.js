import api from '../api'

const createPayment = async (orderId) => {
    const response = await api.post(`/payments/orders/${orderId}`)
    return response.data
}

const getPaymentCheckout = async (transactionId) => {
    const response = await api.get(
        `/payments/transactions/${transactionId}/checkout`
    )
    return response.data
}

const checkPaymentStatus = async (transactionId) => {
    const response = await api.get(`/payments/transactions/${transactionId}/status`)
    return response.data
}

export {
    createPayment,
    getPaymentCheckout,
    checkPaymentStatus
}