
import api from '../api'

const getShipmentById = async (shipmentId) => {
    const response = await api.get(`/shipment/${shipmentId}`)
    return response.data
}

const getOrderShipment = async (orderId) => {
    const response = await api.get(`/orders-shipment/${orderId}/shipment`)
    return response.data
}

export {
    getShipmentById,
    getOrderShipment
}
