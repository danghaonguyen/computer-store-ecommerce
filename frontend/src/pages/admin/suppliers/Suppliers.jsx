
import { useEffect, useMemo, useState } from 'react'
import {
    Search,
    RefreshCw,
    Plus,
    Edit,
    Trash2,
    Building2,
    Users,
    CheckCircle,
    X,
    Mail,
    Phone,
    MapPin,
    ChevronLeft,
    ChevronRight,
    AlertTriangle
} from 'lucide-react'
import { toast } from 'react-toastify'

import {
    getSuppliers,
    createSupplier,
    updateSupplier,
    deleteSupplier
} from '../../../services/admin/adminSupplierService'

import './Suppliers.css'

const PAGE_SIZE_OPTIONS = [5, 10, 15]

const getPageNumbers = (currentPage, totalPages) => {
    if (totalPages <= 5) {
        return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const pages = [1]

    if (currentPage > 3) {
        pages.push('...')
    }

    const startPage = Math.max(2, currentPage - 1)
    const endPage = Math.min(totalPages - 1, currentPage + 1)

    for (let page = startPage; page <= endPage; page++) {
        pages.push(page)
    }

    if (currentPage < totalPages - 2) {
        pages.push('...')
    }

    pages.push(totalPages)

    return pages
}

const Suppliers = () => {
    const [suppliers, setSuppliers] = useState([])
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterStatus, setFilterStatus] = useState('ALL')
    const [showModal, setShowModal] = useState(false)
    const [editingSupplier, setEditingSupplier] = useState(null)

    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [selectedSupplier, setSelectedSupplier] = useState(null)
    const [deleting, setDeleting] = useState(false)

    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(5)

    const [formData, setFormData] = useState({
        name: '',
        contact_person: '',
        email: '',
        phone: '',
        address: '',
        is_active: true
    })

    const fetchSuppliers = async () => {
        try {
            setLoading(true)

            const data = await getSuppliers()
            setSuppliers(data)
        } catch (error) {
            toast.error('Không thể tải danh sách nhà cung cấp')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSuppliers()
    }, [])

    const filteredSuppliers = useMemo(() => {
        return suppliers.filter((supplier) => {
            const keyword = searchTerm.trim().toLowerCase()

            const matchesSearch =
                supplier.name?.toLowerCase().includes(keyword) ||
                supplier.contact_person?.toLowerCase().includes(keyword) ||
                supplier.email?.toLowerCase().includes(keyword) ||
                supplier.phone?.toLowerCase().includes(keyword)

            const matchesStatus =
                filterStatus === 'ALL' ||
                (filterStatus === 'ACTIVE' && supplier.is_active) ||
                (filterStatus === 'INACTIVE' && !supplier.is_active)

            return matchesSearch && matchesStatus
        })
    }, [suppliers, searchTerm, filterStatus])

    const totalSuppliers = suppliers.length

    const activeSuppliers = suppliers.filter(
        (supplier) => supplier.is_active
    ).length

    const inactiveSuppliers = suppliers.filter(
        (supplier) => !supplier.is_active
    ).length

    const totalItems = filteredSuppliers.length
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))

    const paginatedSuppliers = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize

        return filteredSuppliers.slice(
            startIndex,
            startIndex + pageSize
        )
    }, [filteredSuppliers, currentPage, pageSize])

    const startItem = totalItems === 0
        ? 0
        : (currentPage - 1) * pageSize + 1

    const endItem = Math.min(currentPage * pageSize, totalItems)

    const pageNumbers = getPageNumbers(currentPage, totalPages)

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages)
        }
    }, [currentPage, totalPages])

    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value)
        setCurrentPage(1)
    }

    const handleStatusChange = (event) => {
        setFilterStatus(event.target.value)
        setCurrentPage(1)
    }

    const handlePageSizeChange = (event) => {
        setPageSize(Number(event.target.value))
        setCurrentPage(1)
    }

    const handleInputChange = (event) => {
        const { name, value, type, checked } = event.target

        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }))
    }

    const resetForm = () => {
        setFormData({
            name: '',
            contact_person: '',
            email: '',
            phone: '',
            address: '',
            is_active: true
        })

        setEditingSupplier(null)
    }

    const openCreateModal = () => {
        resetForm()
        setShowModal(true)
    }

    const openEditModal = (supplier) => {
        setEditingSupplier(supplier)

        setFormData({
            name: supplier.name || '',
            contact_person: supplier.contact_person || '',
            email: supplier.email || '',
            phone: supplier.phone || '',
            address: supplier.address || '',
            is_active: supplier.is_active
        })

        setShowModal(true)
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        try {
            const supplierData = {
                name: formData.name.trim(),
                contact_person: formData.contact_person.trim() || null,
                email: formData.email.trim() || null,
                phone: formData.phone.trim() || null,
                address: formData.address.trim() || null
            }

            if (editingSupplier) {
                supplierData.is_active = formData.is_active

                await updateSupplier(editingSupplier.id, supplierData)

                toast.success('Cập nhật nhà cung cấp thành công')
            } else {
                await createSupplier(supplierData)

                toast.success('Tạo nhà cung cấp thành công')
            }

            setShowModal(false)
            resetForm()
            setCurrentPage(1)
            await fetchSuppliers()
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể lưu thông tin nhà cung cấp'
            )
        }
    }

    // Mở modal xác nhận xóa
    const openDeleteModal = (supplier) => {
        setSelectedSupplier(supplier)
        setShowDeleteModal(true)
    }

    // Đóng modal xác nhận xóa
    const closeDeleteModal = () => {
        if (deleting) return

        setShowDeleteModal(false)
        setSelectedSupplier(null)
    }

    // Xác nhận xóa nhà cung cấp
    const handleDelete = async () => {
        if (!selectedSupplier) return

        try {
            setDeleting(true)

            await deleteSupplier(selectedSupplier.id)

            toast.success('Xóa nhà cung cấp thành công')

            setSuppliers((prev) =>
                prev.filter(
                    (supplier) => supplier.id !== selectedSupplier.id
                )
            )

            setShowDeleteModal(false)
            setSelectedSupplier(null)
        } catch (error) {
            const detail = error.response?.data?.detail

            if (error.response?.status === 409) {
                toast.error(
                    'Không thể xóa nhà cung cấp vì đã có lịch sử nhập/xuất kho'
                )
            } else {
                toast.error(detail || 'Không thể xóa nhà cung cấp')
            }
        } finally {
            setDeleting(false)
        }
    }

    const formatDate = (date) => {
        if (!date) return '—'

        return new Date(date).toLocaleDateString('vi-VN')
    }

    return (
        <div className="suppliers-page">
            <div className="suppliers-header">
                <div>
                    <h1>Quản lý nhà cung cấp</h1>
                    <p>Quản lý thông tin các nhà cung cấp sản phẩm</p>
                </div>

                <button
                    className="supplier-create-btn"
                    onClick={openCreateModal}
                >
                    <Plus size={18} />
                    Thêm nhà cung cấp
                </button>
            </div>

            <div className="supplier-stats">
                <div className="supplier-stat-card">
                    <div className="supplier-stat-icon total">
                        <Building2 size={22} />
                    </div>
                    <div>
                        <p>Tổng nhà cung cấp</p>
                        <h3>{totalSuppliers}</h3>
                    </div>
                </div>

                <div className="supplier-stat-card">
                    <div className="supplier-stat-icon active">
                        <CheckCircle size={22} />
                    </div>
                    <div>
                        <p>Đang hoạt động</p>
                        <h3>{activeSuppliers}</h3>
                    </div>
                </div>

                <div className="supplier-stat-card">
                    <div className="supplier-stat-icon inactive">
                        <Users size={22} />
                    </div>
                    <div>
                        <p>Ngừng hoạt động</p>
                        <h3>{inactiveSuppliers}</h3>
                    </div>
                </div>
            </div>

            <div className="supplier-toolbar">
                <div className="supplier-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Tìm theo tên, người liên hệ, email, số điện thoại..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                    />
                </div>

                <select
                    value={filterStatus}
                    onChange={handleStatusChange}
                >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="ACTIVE">Đang hoạt động</option>
                    <option value="INACTIVE">Ngừng hoạt động</option>
                </select>

                <button
                    className="supplier-refresh-btn"
                    onClick={fetchSuppliers}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Làm mới
                </button>
            </div>

            <div className="supplier-table-container">
                <table className="supplier-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nhà cung cấp</th>
                            <th>Người liên hệ</th>
                            <th>Email</th>
                            <th>Số điện thoại</th>
                            <th>Địa chỉ</th>
                            <th>Trạng thái</th>
                            <th>Ngày tạo</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="9" className="supplier-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredSuppliers.length === 0 ? (
                            <tr>
                                <td colSpan="9" className="supplier-empty">
                                    Không tìm thấy nhà cung cấp
                                </td>
                            </tr>
                        ) : (
                            paginatedSuppliers.map((supplier) => (
                                <tr key={supplier.id}>
                                    <td>{supplier.id}</td>

                                    <td className="supplier-name">
                                        <Building2 size={17} />
                                        {supplier.name}
                                    </td>

                                    <td>
                                        {supplier.contact_person || '—'}
                                    </td>

                                    <td>
                                        <span className="supplier-contact">
                                            <Mail size={15} />
                                            {supplier.email || '—'}
                                        </span>
                                    </td>

                                    <td>
                                        <span className="supplier-contact">
                                            <Phone size={15} />
                                            {supplier.phone || '—'}
                                        </span>
                                    </td>

                                    <td className="supplier-address">
                                        <span>
                                            <MapPin size={15} />
                                            {supplier.address || '—'}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            className={`supplier-status ${
                                                supplier.is_active
                                                    ? 'active'
                                                    : 'inactive'
                                            }`}
                                        >
                                            {supplier.is_active
                                                ? 'Đang hoạt động'
                                                : 'Ngừng hoạt động'}
                                        </span>
                                    </td>

                                    <td>{formatDate(supplier.created_at)}</td>

                                    <td>
                                        <div className="supplier-actions">
                                            <button
                                                className="supplier-edit-btn"
                                                onClick={() =>
                                                    openEditModal(supplier)
                                                }
                                                title="Chỉnh sửa"
                                            >
                                                <Edit size={17} />
                                            </button>

                                            <button
                                                className="supplier-delete-btn"
                                                onClick={() =>
                                                    openDeleteModal(supplier)
                                                }
                                                title="Xóa"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {!loading && totalItems > 0 && (
                <div className="supplier-pagination">
                    <div className="supplier-pagination-left">
                        <span>Hiển thị</span>

                        <select
                            value={pageSize}
                            onChange={handlePageSizeChange}
                        >
                            {PAGE_SIZE_OPTIONS.map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>

                        <span>/ trang</span>
                    </div>

                    <div className="supplier-pagination-right">
                        <span className="supplier-pagination-range">
                            {startItem}–{endItem} / {totalItems}
                        </span>

                        <div className="supplier-pagination-controls">
                            <button
                                className="supplier-pagination-btn"
                                onClick={() =>
                                    setCurrentPage((prev) => prev - 1)
                                }
                                disabled={currentPage === 1}
                                title="Trang trước"
                            >
                                <ChevronLeft size={17} />
                            </button>

                            {pageNumbers.map((page, index) => (
                                page === '...' ? (
                                    <span
                                        key={`ellipsis-${index}`}
                                        className="supplier-pagination-ellipsis"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        key={page}
                                        className={`supplier-pagination-btn supplier-pagination-number ${
                                            currentPage === page ? 'active' : ''
                                        }`}
                                        onClick={() => setCurrentPage(page)}
                                    >
                                        {page}
                                    </button>
                                )
                            ))}

                            <button
                                className="supplier-pagination-btn"
                                onClick={() =>
                                    setCurrentPage((prev) => prev + 1)
                                }
                                disabled={currentPage === totalPages}
                                title="Trang sau"
                            >
                                <ChevronRight size={17} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create / Edit Modal */}
            {showModal && (
                <div className="supplier-modal-overlay">
                    <div className="supplier-modal">
                        <div className="supplier-modal-header">
                            <div>
                                <h2>
                                    {editingSupplier
                                        ? 'Cập nhật nhà cung cấp'
                                        : 'Thêm nhà cung cấp'}
                                </h2>
                                <p>Nhập thông tin nhà cung cấp</p>
                            </div>

                            <button
                                onClick={() => {
                                    setShowModal(false)
                                    resetForm()
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="supplier-form-group">
                                <label>Tên nhà cung cấp</label>
                                <input
                                    type="text"
                                    name="name"
                                    maxLength="150"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Nhập tên nhà cung cấp"
                                    required
                                />
                            </div>

                            <div className="supplier-form-group">
                                <label>Người liên hệ</label>
                                <input
                                    type="text"
                                    name="contact_person"
                                    maxLength="150"
                                    value={formData.contact_person}
                                    onChange={handleInputChange}
                                    placeholder="Nhập tên người liên hệ"
                                />
                            </div>

                            <div className="supplier-form-row">
                                <div className="supplier-form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        maxLength="255"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="example@email.com"
                                    />
                                </div>

                                <div className="supplier-form-group">
                                    <label>Số điện thoại</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        maxLength="20"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        placeholder="Nhập số điện thoại"
                                    />
                                </div>
                            </div>

                            <div className="supplier-form-group">
                                <label>Địa chỉ</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    placeholder="Nhập địa chỉ nhà cung cấp"
                                />
                            </div>

                            {editingSupplier && (
                                <div className="supplier-form-checkbox">
                                    <input
                                        type="checkbox"
                                        id="supplier-is-active"
                                        name="is_active"
                                        checked={formData.is_active}
                                        onChange={handleInputChange}
                                    />
                                    <label htmlFor="supplier-is-active">
                                        Đang hoạt động
                                    </label>
                                </div>
                            )}

                            <div className="supplier-modal-actions">
                                <button
                                    type="button"
                                    className="supplier-cancel-btn"
                                    onClick={() => {
                                        setShowModal(false)
                                        resetForm()
                                    }}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="supplier-submit-btn"
                                >
                                    <CheckCircle size={17} />
                                    {editingSupplier
                                        ? 'Cập nhật'
                                        : 'Tạo nhà cung cấp'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedSupplier && (
                <div
                    className="supplier-delete-overlay"
                    onClick={closeDeleteModal}
                >
                    <div
                        className="supplier-delete-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="supplier-delete-close"
                            onClick={closeDeleteModal}
                            disabled={deleting}
                            title="Đóng"
                        >
                            <X size={19} />
                        </button>

                        <div className="supplier-delete-icon">
                            <AlertTriangle size={27} />
                        </div>

                        <h2>Xác nhận xóa nhà cung cấp</h2>

                        <p>
                            Bạn có chắc chắn muốn xóa nhà cung cấp{' '}
                            <strong>{selectedSupplier.name}</strong> không?
                        </p>

                        <span className="supplier-delete-warning">
                            Hành động này không thể hoàn tác.
                        </span>

                        <div className="supplier-delete-actions">
                            <button
                                type="button"
                                className="supplier-delete-cancel"
                                onClick={closeDeleteModal}
                                disabled={deleting}
                            >
                                Hủy
                            </button>

                            <button
                                type="button"
                                className="supplier-delete-confirm"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                <Trash2 size={16} />
                                {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Suppliers
