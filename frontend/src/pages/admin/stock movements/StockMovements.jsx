
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    Search,
    Eye,
    ArrowDownToLine,
    ArrowUpFromLine,
    RefreshCw,
    ArrowLeftRight,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminStockMovementService from '../../../services/admin/adminStockMovementService';
import './StockMovements.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

const movementConfig = {
    IN: {
        label: 'Nhập kho',
        className: 'movement-in',
        icon: ArrowDownToLine,
    },
    OUT: {
        label: 'Xuất kho',
        className: 'movement-out',
        icon: ArrowUpFromLine,
    },
    ADJUSTMENT_IN: {
        label: 'Điều chỉnh tăng',
        className: 'movement-adjustment-in',
        icon: RefreshCw,
    },
    ADJUSTMENT_OUT: {
        label: 'Điều chỉnh giảm',
        className: 'movement-adjustment-out',
        icon: RefreshCw,
    },
};

const getPageNumbers = (currentPage, totalPages) => {
    if (totalPages <= 5) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages = [1];

    if (currentPage > 3) {
        pages.push('...');
    }

    const startPage = Math.max(2, currentPage - 1);
    const endPage = Math.min(totalPages - 1, currentPage + 1);

    for (let page = startPage; page <= endPage; page++) {
        pages.push(page);
    }

    if (currentPage < totalPages - 2) {
        pages.push('...');
    }

    pages.push(totalPages);

    return pages;
};

function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleString('vi-VN');
}

function StockMovements() {
    const [movements, setMovements] = useState([]);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('ALL');
    const [loading, setLoading] = useState(true);

    // PAGINATION
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const fetchMovements = async () => {
        try {
            setLoading(true);

            const data =
                await adminStockMovementService.getStockMovements();

            setMovements(data);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tải lịch sử xuất nhập kho.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovements();
    }, []);

    // SEARCH & FILTER
    const filteredMovements = useMemo(() => {
        return movements.filter((item) => {
            const keyword = search.trim().toLowerCase();

            const matchesSearch = [
                item.id,
                item.inventory_id,
                item.supplier_id,
                item.note,
                item.movement_type,
            ].some((value) =>
                String(value ?? '').toLowerCase().includes(keyword)
            );

            const matchesType =
                filterType === 'ALL' ||
                item.movement_type === filterType;

            return matchesSearch && matchesType;
        });
    }, [movements, search, filterType]);

    // STATISTICS
    const stats = useMemo(() => ({
        total: movements.length,
        inbound: movements.filter(
            (item) => item.movement_type === 'IN'
        ).length,
        outbound: movements.filter(
            (item) => item.movement_type === 'OUT'
        ).length,
        adjustment: movements.filter(
            (item) => item.movement_type.startsWith('ADJUSTMENT')
        ).length,
    }), [movements]);

    // PAGINATION
    const totalPages = Math.max(
        1,
        Math.ceil(filteredMovements.length / pageSize)
    );

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedMovements = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;

        return filteredMovements.slice(
            startIndex,
            startIndex + pageSize
        );
    }, [filteredMovements, currentPage, pageSize]);

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    const startItem = filteredMovements.length === 0
        ? 0
        : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(
        currentPage * pageSize,
        filteredMovements.length
    );

    // SEARCH HANDLER
    const handleSearchChange = (value) => {
        setSearch(value);
        setCurrentPage(1);
    };

    // FILTER HANDLER
    const handleFilterTypeChange = (value) => {
        setFilterType(value);
        setCurrentPage(1);
    };

    // PAGE SIZE HANDLER
    const handlePageSizeChange = (value) => {
        setPageSize(Number(value));
        setCurrentPage(1);
    };

    return (
        <div className="stock-movement-page">
            {/* HEADER */}
            <div className="stock-movement-header">
                <div>
                    <h1>Lịch sử xuất nhập kho</h1>
                    <p>Quản lý và theo dõi các giao dịch tồn kho</p>
                </div>

                <Link
                    to="/admin/stock-movements/new"
                    className="stock-movement-primary-btn"
                >
                    <Plus size={18} />
                    Tạo giao dịch
                </Link>
            </div>

            {/* STATISTICS */}
            <div className="stock-movement-stats">
                <div className="stock-movement-stat-card">
                    <div className="movement-stat-icon total">
                        <ArrowLeftRight size={21} />
                    </div>
                    <div>
                        <span>Tổng giao dịch</span>
                        <strong>{stats.total}</strong>
                    </div>
                </div>

                <div className="stock-movement-stat-card">
                    <div className="movement-stat-icon inbound">
                        <ArrowDownToLine size={21} />
                    </div>
                    <div>
                        <span>Nhập kho</span>
                        <strong>{stats.inbound}</strong>
                    </div>
                </div>

                <div className="stock-movement-stat-card">
                    <div className="movement-stat-icon outbound">
                        <ArrowUpFromLine size={21} />
                    </div>
                    <div>
                        <span>Xuất kho</span>
                        <strong>{stats.outbound}</strong>
                    </div>
                </div>

                <div className="stock-movement-stat-card">
                    <div className="movement-stat-icon adjustment">
                        <RefreshCw size={21} />
                    </div>
                    <div>
                        <span>Điều chỉnh</span>
                        <strong>{stats.adjustment}</strong>
                    </div>
                </div>
            </div>

            {/* TABLE */}
            <div className="stock-movement-content">
                <div className="stock-movement-toolbar">
                    <div className="stock-movement-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Tìm theo ID, Inventory, Supplier..."
                            value={search}
                            onChange={(e) =>
                                handleSearchChange(e.target.value)
                            }
                        />
                    </div>

                    <select
                        value={filterType}
                        onChange={(e) =>
                            handleFilterTypeChange(e.target.value)
                        }
                    >
                        <option value="ALL">Tất cả giao dịch</option>
                        <option value="IN">Nhập kho</option>
                        <option value="OUT">Xuất kho</option>
                        <option value="ADJUSTMENT_IN">
                            Điều chỉnh tăng
                        </option>
                        <option value="ADJUSTMENT_OUT">
                            Điều chỉnh giảm
                        </option>
                    </select>
                </div>

                <div className="stock-movement-table-wrapper">
                    <table className="stock-movement-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Inventory ID</th>
                                <th>Supplier ID</th>
                                <th>Loại giao dịch</th>
                                <th>Số lượng</th>
                                <th>Ghi chú</th>
                                <th>Thời gian</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="movement-empty">
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : filteredMovements.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="movement-empty">
                                        Không tìm thấy giao dịch nào.
                                    </td>
                                </tr>
                            ) : (
                                paginatedMovements.map((item) => {
                                    const config =
                                        movementConfig[item.movement_type];

                                    const Icon = config?.icon;

                                    return (
                                        <tr key={item.id}>
                                            <td>{item.id}</td>

                                            <td>{item.inventory_id}</td>

                                            <td>
                                                {item.supplier_id
                                                    ? `${item.supplier_id}`
                                                    : '—'}
                                            </td>

                                            <td>
                                                <span
                                                    className={`movement-type-badge ${
                                                        config?.className || ''
                                                    }`}
                                                >
                                                    {Icon && <Icon size={14} />}
                                                    {config?.label ||
                                                        item.movement_type}
                                                </span>
                                            </td>

                                            <td className="movement-quantity">
                                                {item.quantity}
                                            </td>

                                            <td className="movement-note">
                                                {item.note || '—'}
                                            </td>

                                            <td>
                                                {formatDate(item.created_at)}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/admin/stock-movements/${item.id}`}
                                                    className="movement-action-btn"
                                                    title="Xem chi tiết"
                                                >
                                                    <Eye size={17} />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                <div className="stock-movement-pagination">
                    <div className="stock-movement-pagination-left">
                        <span>Hiển thị</span>

                        <select
                            value={pageSize}
                            onChange={(e) =>
                                handlePageSizeChange(e.target.value)
                            }
                            disabled={loading}
                        >
                            {PAGE_SIZE_OPTIONS.map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>

                        <span>mỗi trang</span>
                    </div>

                    <div className="stock-movement-pagination-right">
                        <span className="stock-movement-pagination-range">
                            {startItem}–{endItem} / {filteredMovements.length}
                        </span>

                        <div className="stock-movement-pagination-controls">
                            <button
                                type="button"
                                className="stock-movement-pagination-btn"
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.max(1, prev - 1)
                                    )
                                }
                                disabled={loading || currentPage === 1}
                                aria-label="Trang trước"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            {pageNumbers.map((page, index) =>
                                page === '...' ? (
                                    <span
                                        key={`ellipsis-${index}`}
                                        className="stock-movement-pagination-ellipsis"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        key={page}
                                        type="button"
                                        className={`stock-movement-pagination-number ${
                                            currentPage === page ? 'active' : ''
                                        }`}
                                        onClick={() => setCurrentPage(page)}
                                        disabled={loading}
                                    >
                                        {page}
                                    </button>
                                )
                            )}

                            <button
                                type="button"
                                className="stock-movement-pagination-btn"
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.min(totalPages, prev + 1)
                                    )
                                }
                                disabled={
                                    loading || currentPage === totalPages
                                }
                                aria-label="Trang sau"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default StockMovements;
