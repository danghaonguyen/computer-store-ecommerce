import api from '../api'

const getNotifications = async () => {
    const response = await api.get('/admin/notifications')
    return response.data
}

const createNotification = async (notificationData) => {
    const response = await api.post('/admin/notifications', notificationData)
    return response.data
}

const deleteNotification = async (notificationId) => {
    const response = await api.delete(`/admin/notifications/${notificationId}`)
    return response.data
}

export {
    getNotifications,
    createNotification,
    deleteNotification
}