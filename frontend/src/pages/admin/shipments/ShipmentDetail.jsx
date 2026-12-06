
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
    ArrowLeft,
    Package,
    Truck,
    MapPin,
    User,
    Phone,
    Mail,
    Calendar,
    Save,
    RefreshCw
} from 'lucide-react'
import { toast } from 'react-toastify'

import {
    getShipmentById,
    updateShipment
} from '../../../services/admin/adminShipmentService'

import './ShipmentDetail.css'

const statusLabels = {
    PENDING: 'Chờ xử lý',
    PREPARING: 'Đang chuẩn bị',
    SHIPPED: 'Đã gửi hàng',
    IN_TRANSIT: 'Đang vận chuyển',
    DELIVERED: 'Đã giao hàng',
    FAILED: 'Giao hàng thất bại',
    RETURNED: 'Đã hoàn hàng'
}

const ShipmentDetail = () => {
    const { id } = useParams()
    const navigate = useNavigate()

    const [shipment, setShipment] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        shipping_provider: '',
        tracking_number: '',
        shipping_status: 'PENDING',
        shipping_fee: '0',
        shipped_at: '',
        delivered_at: '',
        note: ''
    })

    const fetchShipment = async () => {
        try {
            setLoading(true)

            const data = await getShipmentById(id)

            setShipment(data)
            setFormData({
                shipping_provider: data.shipping_provider || '',
                tracking_number: data.tracking_number || '',
                shipping_status: data.shipping_status,
                shipping_fee: data.shipping_fee ?? '0',
                shipped_at: data.shipped_at ? data.shipped_at.slice(0, 16) : '',
                delivered_at: data.delivered_at ? data.delivered_at.slice(0, 16) : '',
                note: data.note || ''
            })
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Không thể tải thông tin vận chuyển')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchShipment()
    }, [id])

    const handleUpdate = async (e) => {
        e.preventDefault()

        try {
            setSaving(true)

            const updateData = {
                shipping_provider: formData.shipping_provider || null,
                tracking_number: formData.tracking_number || null,
                shipping_status: formData.shipping_status,
                shipping_fee: Number(formData.shipping_fee),
                shipped_at: formData.shipped_at
                    ? new Date(formData.shipped_at).toISOString()
                    : null,
                delivered_at: formData.delivered_at
                    ? new Date(formData.delivered_at).toISOString()
                    : null,
                note: formData.note || null
            }

            const data = await updateShipment(id, updateData)

            setShipment(data)
            toast.success('Cập nhật đơn vận chuyển thành công')
            fetchShipment()
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Không thể cập nhật đơn vận chuyển')
        } finally {
            setSaving(false)
        }
    }

    const formatCurrency = (value) => {
        return Number(value || 0).toLocaleString('vi-VN') + ' ₫'
    }

    const formatDate = (value) => {
        if (!value) return '—'
        return new Date(value).toLocaleString('vi-VN')
    }

    if (loading) {
        return <div className="shipment-detail-loading">Đang tải thông tin vận chuyển...</div>
    }

    if (!shipment) {
        return (
            <div className="shipment-detail-loading">
                Không tìm thấy đơn vận chuyển
                <button onClick={() => navigate('/admin/shipments')}>
                    Quay lại danh sách vận chuyển
                </button>
            </div>
        )
    }

    const order = shipment.order
    const customer = order?.user

    return (
        <div className="shipment-detail-page">
            <div className="shipment-detail-header">
                <div>
                    <h1>Chi tiết vận chuyển</h1>
                    <p>Mã vận chuyển {shipment.id}</p>
                </div>

                <div className="shipment-detail-header-actions">
                    <Link to="/admin/shipments" className="shipment-back-link">
                        <ArrowLeft size={17} />
                        Quay lại
                    </Link>

                    <button
                        className="shipment-detail-refresh"
                        onClick={fetchShipment}
                    >
                        <RefreshCw size={17} />
                        Làm mới
                    </button>
                </div>
            </div>

            <div className="shipment-detail-layout">
                <div className="shipment-detail-main">
                    <div className="shipment-detail-card">
                        <div className="shipment-detail-card-title">
                            <Package size={19} />
                            <h2>Thông tin vận chuyển</h2>
                        </div>

                        <div className="shipment-detail-grid">
                            <div>
                                <span>Mã vận chuyển</span>
                                <strong>{shipment.id}</strong>
                            </div>

                            <div>
                                <span>Mã đơn hàng</span>
                                <strong>{order?.order_number || `${shipment.order_id}`}</strong>
                            </div>

                            <div>
                                <span>Trạng thái vận chuyển</span>
                                <strong className={`shipment-status ${shipment.shipping_status?.toLowerCase()}`}>
                                    {statusLabels[shipment.shipping_status] || shipment.shipping_status}
                                </strong>
                            </div>

                            <div>
                                <span>Phí vận chuyển</span>
                                <strong>{formatCurrency(shipment.shipping_fee)}</strong>
                            </div>

                            <div>
                                <span>Ngày tạo</span>
                                <strong>{formatDate(shipment.created_at)}</strong>
                            </div>

                            <div>
                                <span>Ngày cập nhật</span>
                                <strong>{formatDate(shipment.updated_at)}</strong>
                            </div>
                        </div>
                    </div>

                    <div className="shipment-detail-card">
                        <div className="shipment-detail-card-title">
                            <User size={19} />
                            <h2>Thông tin khách hàng</h2>
                        </div>

                        <div className="shipment-customer-info">
                            <div>
                                <User size={17} />
                                <span>{customer?.full_name || customer?.username || '—'}</span>
                            </div>

                            <div>
                                <Mail size={17} />
                                <span>{customer?.email || '—'}</span>
                            </div>

                            <div>
                                <Phone size={17} />
                                <span>{order?.recipient_phone || customer?.phone || '—'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="shipment-detail-card">
                        <div className="shipment-detail-card-title">
                            <MapPin size={19} />
                            <h2>Địa chỉ giao hàng</h2>
                        </div>

                        <div className="shipment-address">
                            <strong>{order?.recipient_name || '—'}</strong>
                            <p>{order?.recipient_phone || '—'}</p>
                            <p>
                                {[
                                    order?.shipping_address,
                                    order?.shipping_ward,
                                    order?.shipping_district,
                                    order?.shipping_province
                                ].filter(Boolean).join(', ') || 'Chưa có địa chỉ giao hàng'}
                            </p>
                        </div>
                    </div>

                    <div className="shipment-detail-card">
                        <div className="shipment-detail-card-title">
                            <Calendar size={19} />
                            <h2>Lịch sử vận chuyển</h2>
                        </div>

                        <div className="shipment-timeline">
                            <div className="shipment-timeline-item">
                                <span className="shipment-timeline-dot"></span>
                                <section>
                                    <strong>Tạo đơn vận chuyển</strong>
                                    <p>{formatDate(shipment.created_at)}</p>
                                </section>
                            </div>

                            <div className="shipment-timeline-item">
                                <span className="shipment-timeline-dot"></span>
                                <section>
                                    <strong>Ngày gửi hàng</strong>
                                    <p>{formatDate(shipment.shipped_at)}</p>
                                </section>
                            </div>

                            <div className="shipment-timeline-item">
                                <span className="shipment-timeline-dot"></span>
                                <section>
                                    <strong>Ngày giao hàng</strong>
                                    <p>{formatDate(shipment.delivered_at)}</p>
                                </section>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="shipment-detail-sidebar">
                    <form className="shipment-detail-card" onSubmit={handleUpdate}>
                        <div className="shipment-detail-card-title">
                            <Truck size={19} />
                            <h2>Cập nhật vận chuyển</h2>
                        </div>

                        <div className="shipment-edit-group">
                            <label>Đơn vị vận chuyển</label>
                            <input
                                type="text"
                                value={formData.shipping_provider}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    shipping_provider: e.target.value
                                })}
                                placeholder="Nhập đơn vị vận chuyển"
                            />
                        </div>

                        <div className="shipment-edit-group">
                            <label>Mã vận đơn</label>
                            <input
                                type="text"
                                value={formData.tracking_number}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    tracking_number: e.target.value
                                })}
                                placeholder="Nhập mã vận đơn"
                            />
                        </div>

                        <div className="shipment-edit-group">
                            <label>Trạng thái vận chuyển</label>
                            <select
                                value={formData.shipping_status}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    shipping_status: e.target.value
                                })}
                            >
                                {Object.entries(statusLabels).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="shipment-edit-group">
                            <label>Phí vận chuyển</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={formData.shipping_fee}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    shipping_fee: e.target.value
                                })}
                            />
                        </div>

                        <div className="shipment-edit-group">
                            <label>Ngày gửi hàng</label>
                            <input
                                type="datetime-local"
                                value={formData.shipped_at}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    shipped_at: e.target.value
                                })}
                            />
                        </div>

                        <div className="shipment-edit-group">
                            <label>Ngày giao hàng</label>
                            <input
                                type="datetime-local"
                                value={formData.delivered_at}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    delivered_at: e.target.value
                                })}
                            />
                        </div>

                        <div className="shipment-edit-group">
                            <label>Ghi chú</label>
                            <textarea
                                rows="4"
                                value={formData.note}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    note: e.target.value
                                })}
                                placeholder="Nhập ghi chú vận chuyển"
                            />
                        </div>

                        <button
                            type="submit"
                            className="shipment-save-btn"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default ShipmentDetail
