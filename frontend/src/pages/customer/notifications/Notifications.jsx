
import { useEffect, useMemo, useState } from 'react'
import {
    Bell,
    Check,
    CheckCheck,
    Trash2,
    RefreshCw,
    Inbox,
    Clock
} from 'lucide-react'
import { toast } from 'react-toastify'

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from '../../../services/customer/notificationService'

import './Notifications.css'

function Notifications() {
    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(true)
    const [filterStatus, setFilterStatus] = useState('ALL')

    const fetchNotifications = async () => {
        try {
            setLoading(true)
            const data = await getNotifications()
            setNotifications(data)
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Không thể tải thông báo')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchNotifications()
    }, [])

    const filteredNotifications = useMemo(() => {
        if (filterStatus === 'READ') {
            return notifications.filter(notification => notification.is_read)
        }

        if (filterStatus === 'UNREAD') {
            return notifications.filter(notification => !notification.is_read)
        }

        return notifications
    }, [notifications, filterStatus])

    const unreadCount = notifications.filter(notification => !notification.is_read).length
    const readCount = notifications.filter(notification => notification.is_read).length

    const handleMarkAsRead = async (notificationId) => {
        try {
            const updatedNotification = await markNotificationAsRead(notificationId)

            setNotifications(prev =>
                prev.map(notification =>
                    notification.id === notificationId
                        ? updatedNotification
                        : notification
                )
            )

            toast.success('Đã đánh dấu thông báo là đã đọc')
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Không thể cập nhật thông báo')
        }
    }

    const handleMarkAllAsRead = async () => {
        try {
            await markAllNotificationsAsRead()

            setNotifications(prev =>
                prev.map(notification => ({
                    ...notification,
                    is_read: true
                }))
            )

            toast.success('Đã đánh dấu tất cả thông báo là đã đọc')
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Không thể cập nhật thông báo')
        }
    }

    const handleDelete = async (notificationId) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa thông báo này?')) {
            return
        }

        try {
            await deleteNotification(notificationId)

            setNotifications(prev =>
                prev.filter(notification => notification.id !== notificationId)
            )

            toast.success('Xóa thông báo thành công')
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Không thể xóa thông báo')
        }
    }

    const formatDate = (date) => {
        if (!date) return ''

        return new Date(date).toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div className="customer-notifications">
            {/* Header */}
            <div className="notifications-header">
                <div className="notifications-heading">
                    <span className="notifications-eyebrow">
                        CUSTOMER CENTER
                    </span>

                    <h2>Thông báo</h2>
                    <p>Cập nhật những thông tin mới nhất từ cửa hàng</p>
                </div>

                <button
                    className="notifications-refresh"
                    onClick={fetchNotifications}
                    disabled={loading}
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'spinning' : ''}
                    />
                    Làm mới
                </button>
            </div>

            {/* Statistics */}
            <div className="notifications-stats">
                <div className="notification-stat">
                    <div className="notification-stat-icon total">
                        <Bell size={20} />
                    </div>

                    <div className="notification-stat-info">
                        <span>Tổng thông báo</span>
                        <strong>{notifications.length}</strong>
                    </div>
                </div>

                <div className="notification-stat">
                    <div className="notification-stat-icon unread">
                        <Inbox size={20} />
                    </div>

                    <div className="notification-stat-info">
                        <span>Chưa đọc</span>
                        <strong>{unreadCount}</strong>
                    </div>
                </div>

                <div className="notification-stat">
                    <div className="notification-stat-icon read">
                        <CheckCheck size={20} />
                    </div>

                    <div className="notification-stat-info">
                        <span>Đã đọc</span>
                        <strong>{readCount}</strong>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="notifications-toolbar">
                <div className="notifications-filters">
                    <button
                        className={filterStatus === 'ALL' ? 'active' : ''}
                        onClick={() => setFilterStatus('ALL')}
                    >
                        Tất cả
                        <span>{notifications.length}</span>
                    </button>

                    <button
                        className={filterStatus === 'UNREAD' ? 'active' : ''}
                        onClick={() => setFilterStatus('UNREAD')}
                    >
                        Chưa đọc
                        <span>{unreadCount}</span>
                    </button>

                    <button
                        className={filterStatus === 'READ' ? 'active' : ''}
                        onClick={() => setFilterStatus('READ')}
                    >
                        Đã đọc
                        <span>{readCount}</span>
                    </button>
                </div>

                <button
                    className="notifications-mark-all"
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0}
                >
                    <CheckCheck size={16} />
                    Đánh dấu tất cả đã đọc
                </button>
            </div>

            {/* Notification list */}
            <div className="notifications-list">
                {loading ? (
                    <div className="notifications-empty">
                        <RefreshCw size={30} className="spinning" />
                        <h3>Đang tải thông báo</h3>
                        <p>Vui lòng chờ trong giây lát...</p>
                    </div>
                ) : filteredNotifications.length === 0 ? (
                    <div className="notifications-empty">
                        <div className="notifications-empty-icon">
                            <Bell size={32} />
                        </div>

                        <h3>Không có thông báo</h3>

                        <p>
                            {filterStatus === 'UNREAD'
                                ? 'Bạn đã đọc tất cả thông báo'
                                : filterStatus === 'READ'
                                    ? 'Chưa có thông báo nào được đọc'
                                    : 'Hiện tại chưa có thông báo nào'}
                        </p>
                    </div>
                ) : (
                    filteredNotifications.map(notification => (
                        <div
                            className={`notification-item ${notification.is_read ? 'read' : 'unread'}`}
                            key={notification.id}
                        >
                            <div className={`notification-item-icon ${notification.is_read ? 'read' : 'unread'}`}>
                                <Bell size={19} />
                            </div>

                            <div className="notification-item-content">
                                <div className="notification-item-top">
                                    <h3>{notification.title}</h3>

                                    {!notification.is_read && (
                                        <span className="notification-unread-label">
                                            Chưa đọc
                                        </span>
                                    )}
                                </div>

                                <p>{notification.message}</p>

                                <div className="notification-item-meta">
                                    <span>
                                        <Clock size={14} />
                                        {formatDate(notification.created_at)}
                                    </span>

                                    <span className="notification-type">
                                        {notification.notification_type}
                                    </span>
                                </div>
                            </div>

                            <div className="notification-item-actions">
                                {!notification.is_read && (
                                    <button
                                        className="notification-read-action"
                                        title="Đánh dấu đã đọc"
                                        onClick={() => handleMarkAsRead(notification.id)}
                                    >
                                        <Check size={17} />
                                    </button>
                                )}

                                <button
                                    className="notification-delete"
                                    title="Xóa thông báo"
                                    onClick={() => handleDelete(notification.id)}
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default Notifications
