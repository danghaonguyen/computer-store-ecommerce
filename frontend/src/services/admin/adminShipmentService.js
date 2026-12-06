import api from '../api'

const getShipments = async () => {
    const response = await api.get('/admin/shipments')
    return response.data
}

const getShipmentById = async (shipmentId) => {
    const response = await api.get(`/admin/shipments/${shipmentId}`)
    return response.data
}

const createShipment = async (shipmentData) => {
    const response = await api.post('/admin/shipments', shipmentData)
    return response.data
}

const updateShipment = async (shipmentId, shipmentData) => {
    const response = await api.patch(`/admin/shipments/${shipmentId}`, shipmentData)
    return response.data
}

export {
    getShipments,
    getShipmentById,
    createShipment,
    updateShipment
}