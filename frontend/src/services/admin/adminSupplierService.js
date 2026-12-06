
import api from '../api'

const getSuppliers = async () => {
    const response = await api.get('/admin/suppliers')
    return response.data
}

const getSupplierById = async (supplierId) => {
    const response = await api.get(`/admin/suppliers/${supplierId}`)
    return response.data
}

const createSupplier = async (supplierData) => {
    const response = await api.post('/admin/suppliers', supplierData)
    return response.data
}

const updateSupplier = async (supplierId, supplierData) => {
    const response = await api.patch(`/admin/suppliers/${supplierId}`, supplierData)
    return response.data
}

const deleteSupplier = async (supplierId) => {
    const response = await api.delete(`/admin/suppliers/${supplierId}`)
    return response.data
}

export {
    getSuppliers,
    getSupplierById,
    createSupplier,
    updateSupplier,
    deleteSupplier
}
