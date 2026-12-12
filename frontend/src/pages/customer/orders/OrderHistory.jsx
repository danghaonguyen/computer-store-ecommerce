
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    SlidersHorizontal,
    PackageSearch,
    ChevronDown,
    Check,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

import orderService from '../../../services/customer/orderService';
import './OrderHistory.css';

const ORDERS_PER_PAGE = 2;

const orderStatuses = [
    { value: 'PENDING', label: 'Chờ xác nhận' },
    { value: 'CONFIRMED', label: 'Đã xác nhận' },
    { value: 'PROCESSING', label: 'Đang xử lý' },
    { value: 'SHIPPED', label: 'Đang giao hàng' },
    { value: 'DELIVERED', label: 'Đã giao hàng' },
    { value: 'CANCELLED', label: 'Đã hủy' },
    { value: 'FAILED', label: 'Thất bại' },
];

function formatPrice(price) {
    if (price === null || price === undefined) {
        return 'Chưa có thông tin';
    }

    return `${Number(price).toLocaleString('vi-VN')} ₫`;
}

function formatDate(date) {
    if (!date) return 'Không có thông tin';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Không có thông tin';
    }

    return parsedDate.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatStatus(status) {
    return (
        orderStatuses.find((item) => item.value === status)?.label ||
        'Không xác định'
    );
}

function getPaginationPages(totalPages, currentPage) {
    if (totalPages <= 5) {
        return Array.from(
            { length: totalPages },
            (_, index) => index + 1
        );
    }

    let startPage = Math.max(2, currentPage - 1);
    let endPage = Math.min(totalPages - 1, currentPage + 1);

    if (currentPage <= 3) {
        startPage = 2;
        endPage = 4;
    } else if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3;
        endPage = totalPages - 1;
    }

    const pages = [1];

    if (startPage > 2) {
        pages.push('left-ellipsis');
    }

    for (let page = startPage; page <= endPage; page++) {
        pages.push(page);
    }

    if (endPage < totalPages - 1) {
        pages.push('right-ellipsis');
    }

    pages.push(totalPages);

    return pages;
}

/* =========================================
   CUSTOM DROPDOWN
========================================= */

function FilterDropdown({
    icon: Icon,
    value,
    options,
    placeholder,
    ariaLabel,
    onChange,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedOption = options.find(
        (option) => option.value === value
    );

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const handleSelect = (optionValue) => {
        onChange(optionValue);
        setIsOpen(false);
    };

    return (
        <div
            className={`orders-filter custom-dropdown ${
                isOpen ? 'dropdown-open' : ''
            }`}
            ref={dropdownRef}
        >
            <Icon size={17} className="dropdown-leading-icon" />

            <button
                type="button"
                className="dropdown-trigger"
                onClick={() => setIsOpen((previous) => !previous)}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
            >
                <span className={!value ? 'dropdown-placeholder' : ''}>
                    {selectedOption?.label || placeholder}
                </span>

                <ChevronDown
                    size={16}
                    className="dropdown-chevron"
                />
            </button>

            {isOpen && (
                <div
                    className="dropdown-menu"
                    role="listbox"
                    aria-label={ariaLabel}
                >
                    {options.map((option) => {
                        const isSelected = option.value === value;

                        return (
                            <button
                                type="button"
                                key={option.value || 'all'}
                                className={`dropdown-option ${
                                    isSelected ? 'selected' : ''
                                }`}
                                onClick={() => handleSelect(option.value)}
                                role="option"
                                aria-selected={isSelected}
                            >
                                <span>{option.label}</span>

                                {isSelected && (
                                    <Check
                                        size={16}
                                        className="dropdown-check"
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

/* =========================================
   ORDER HISTORY
========================================= */

function OrderHistory() {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [productFilter, setProductFilter] = useState('');

    // LẤY DANH SÁCH ĐƠN HÀNG
    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const data = await orderService.getOrders();
                setOrders(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.detail ||
                    'Không thể tải danh sách đơn hàng.'
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchOrders();
    }, []);

    // ĐƯA VỀ TRANG ĐẦU KHI THAY ĐỔI BỘ LỌC
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, productFilter]);

    // LẤY DANH SÁCH TÊN SẢN PHẨM DUY NHẤT
    const productOptions = [
        ...new Set(
            orders.flatMap((order) =>
                (order.items || [])
                    .map((item) => item.product_name)
                    .filter(Boolean)
            )
        ),
    ].sort((a, b) => a.localeCompare(b, 'vi'));

    // CHUYỂN DỮ LIỆU THÀNH OPTION CHO DROPDOWN
    const statusDropdownOptions = [
        { value: '', label: 'Tất cả trạng thái' },
        ...orderStatuses,
    ];

    const productDropdownOptions = [
        { value: '', label: 'Tất cả sản phẩm' },
        ...productOptions.map((product) => ({
            value: product,
            label: product,
        })),
    ];

    // LỌC ĐƠN HÀNG
    const filteredOrders = orders.filter((order) => {
        const matchesSearch = order.order_number
            ?.toLowerCase()
            .includes(searchTerm.trim().toLowerCase());

        const matchesStatus =
            !statusFilter || order.status === statusFilter;

        const matchesProduct =
            !productFilter ||
            order.items?.some(
                (item) => item.product_name === productFilter
            );

        return matchesSearch && matchesStatus && matchesProduct;
    });

    // PHÂN TRANG
    const totalPages = Math.ceil(
        filteredOrders.length / ORDERS_PER_PAGE
    );

    const startIndex = (currentPage - 1) * ORDERS_PER_PAGE;

    const currentOrders = filteredOrders.slice(
        startIndex,
        startIndex + ORDERS_PER_PAGE
    );

    const paginationPages = getPaginationPages(
        totalPages,
        currentPage
    );

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) return;

        setCurrentPage(page);
    };

    // XÓA BỘ LỌC
    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('');
        setProductFilter('');
    };

    // TRẠNG THÁI ĐANG TẢI
    if (isLoading) {
        return (
            <div className="orders-loading">
                Đang tải danh sách đơn hàng...
            </div>
        );
    }

    return (
        <div className="orders-page">
            <div className="orders-container">

                {/* TIÊU ĐỀ */}
                <div className="orders-header">
                    <div>
                        <h1>Đơn hàng của tôi</h1>
                        <p>
                            Theo dõi và quản lý các đơn hàng bạn đã đặt.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="orders-shopping-button"
                    >
                        Tiếp tục mua sắm
                    </Link>
                </div>

                {/* TÌM KIẾM VÀ BỘ LỌC */}
                {orders.length > 0 && (
                    <div className="orders-toolbar">

                        {/* TÌM KIẾM THEO MÃ ĐƠN HÀNG */}
                        <div className="orders-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Tìm theo mã đơn hàng..."
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                aria-label="Tìm kiếm theo mã đơn hàng"
                            />
                        </div>

                        {/* LỌC THEO TRẠNG THÁI */}
                        <FilterDropdown
                            icon={SlidersHorizontal}
                            value={statusFilter}
                            options={statusDropdownOptions}
                            placeholder="Tất cả trạng thái"
                            ariaLabel="Lọc đơn hàng theo trạng thái"
                            onChange={setStatusFilter}
                        />

                        {/* LỌC THEO SẢN PHẨM */}
                        <FilterDropdown
                            icon={PackageSearch}
                            value={productFilter}
                            options={productDropdownOptions}
                            placeholder="Tất cả sản phẩm"
                            ariaLabel="Lọc đơn hàng theo sản phẩm"
                            onChange={setProductFilter}
                        />
                    </div>
                )}

                {/* CHƯA CÓ ĐƠN HÀNG */}
                {orders.length === 0 ? (
                    <div className="orders-empty">
                        <h2>Bạn chưa có đơn hàng nào</h2>
                        <p>
                            Hãy khám phá sản phẩm và đặt đơn hàng đầu tiên của bạn.
                        </p>

                        <Link to="/products">
                            Khám phá sản phẩm
                        </Link>
                    </div>

                ) : filteredOrders.length === 0 ? (

                    /* KHÔNG TÌM THẤY ĐƠN HÀNG */
                    <div className="orders-empty orders-no-results">
                        <h2>Không tìm thấy đơn hàng</h2>
                        <p>
                            Không có đơn hàng nào phù hợp với nội dung tìm kiếm
                            hoặc bộ lọc hiện tại.
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                        >
                            Xóa bộ lọc
                        </button>
                    </div>

                ) : (
                    <>
                        {/* THÔNG TIN KẾT QUẢ */}
                        <div className="orders-result-info">
                            Hiển thị {startIndex + 1} -{' '}
                            {Math.min(
                                startIndex + ORDERS_PER_PAGE,
                                filteredOrders.length
                            )}{' '}
                            trong tổng số {filteredOrders.length} đơn hàng
                        </div>

                        {/* DANH SÁCH ĐƠN HÀNG */}
                        <div className="orders-list">
                            {currentOrders.map((order) => (
                                <div
                                    className="order-card"
                                    key={order.id}
                                >
                                    {/* THÔNG TIN MÃ ĐƠN VÀ TRẠNG THÁI */}
                                    <div className="order-card-header">
                                        <div>
                                            <span className="order-label">
                                                Mã đơn hàng
                                            </span>

                                            <h3>{order.order_number}</h3>
                                        </div>

                                        <span
                                            className={`order-status status-${order.status?.toLowerCase()}`}
                                        >
                                            {formatStatus(order.status)}
                                        </span>
                                    </div>

                                    {/* DANH SÁCH SẢN PHẨM */}
                                    <div className="order-card-products">
                                        <span className="order-products-label">
                                            Sản phẩm đã đặt
                                        </span>

                                        <div className="order-products-list">
                                            {order.items?.length > 0 ? (
                                                order.items.map((item) => (
                                                    <div
                                                        className="order-product-item"
                                                        key={item.id}
                                                    >
                                                        <span className="order-product-name">
                                                            {item.product_name}
                                                        </span>

                                                        <span className="order-product-quantity">
                                                            x{item.quantity}
                                                        </span>
                                                    </div>
                                                ))
                                            ) : (
                                                <span className="order-product-empty">
                                                    Không có thông tin sản phẩm.
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* THÔNG TIN ĐƠN HÀNG */}
                                    <div className="order-card-info">
                                        <div>
                                            <span>Ngày đặt hàng</span>
                                            <strong>
                                                {formatDate(order.created_at)}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Tổng thanh toán</span>
                                            <strong>
                                                {formatPrice(order.total_amount)}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Số loại sản phẩm</span>
                                            <strong>
                                                {order.items?.length || 0} sản phẩm
                                            </strong>
                                        </div>
                                    </div>

                                    {/* XEM CHI TIẾT */}
                                    <div className="order-card-footer">
                                        <Link to={`/orders/${order.id}`}>
                                            Xem chi tiết đơn hàng
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* PHÂN TRANG */}
                        {totalPages > 1 && (
                            <div className="orders-pagination">
                                <button
                                    type="button"
                                    className="pagination-nav"
                                    onClick={() =>
                                        handlePageChange(currentPage - 1)
                                    }
                                    disabled={currentPage === 1}
                                >
                                    Trước
                                </button>

                                {paginationPages.map((page) => {
                                    if (typeof page === 'string') {
                                        return (
                                            <span
                                                className="pagination-ellipsis"
                                                key={page}
                                            >
                                                ...
                                            </span>
                                        );
                                    }

                                    return (
                                        <button
                                            type="button"
                                            key={page}
                                            className={`pagination-number ${
                                                currentPage === page
                                                    ? 'active'
                                                    : ''
                                            }`}
                                            onClick={() =>
                                                handlePageChange(page)
                                            }
                                            aria-current={
                                                currentPage === page
                                                    ? 'page'
                                                    : undefined
                                            }
                                            aria-label={`Trang ${page}`}
                                        >
                                            {page}
                                        </button>
                                    );
                                })}

                                <button
                                    type="button"
                                    className="pagination-nav"
                                    onClick={() =>
                                        handlePageChange(currentPage + 1)
                                    }
                                    disabled={currentPage === totalPages}
                                >
                                    Tiếp
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default OrderHistory;
