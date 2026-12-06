
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    Search,
    Eye,
    Package,
    Warehouse,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';

import adminInventoryService from '../../../services/admin/adminInventoryService';
import './Inventories.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

function getPageNumbers(currentPage, totalPages) {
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
}

function Inventories() {
    const [inventories, setInventories] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    // FETCH INVENTORIES
    const fetchInventories = async () => {
        try {
            setLoading(true);

            const data = await adminInventoryService.getInventories();

            setInventories(data);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                'Không thể tải danh sách tồn kho'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventories();
    }, []);

    // SEARCH
    const filteredInventories = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return inventories;

        return inventories.filter((item) =>
            [
                item.id,
                item.warehouse_name,
                item.product_name,
                item.variant_name,
                item.sku,
            ].some((value) =>
                String(value ?? '').toLowerCase().includes(keyword)
            )
        );
    }, [inventories, search]);

    // STATISTICS
    const totalQuantity = inventories.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalReserved = inventories.reduce(
        (total, item) => total + item.reserved_quantity,
        0
    );

    const totalAvailable = totalQuantity - totalReserved;

    // PAGINATION
    const totalRecords = filteredInventories.length;
    const totalPages = Math.ceil(totalRecords / pageSize);

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;

    const paginatedInventories = filteredInventories.slice(
        startIndex,
        endIndex
    );

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    const startRecord = totalRecords === 0 ? 0 : startIndex + 1;
    const endRecord = Math.min(endIndex, totalRecords);

    useEffect(() => {
        if (currentPage > totalPages && totalPages > 0) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // SEARCH HANDLER
    const handleSearch = (event) => {
        setSearch(event.target.value);
        setCurrentPage(1);
    };

    // PAGE SIZE HANDLER
    const handlePageSizeChange = (event) => {
        setPageSize(Number(event.target.value));
        setCurrentPage(1);
    };

    return (
        <div className="inventory-page">
            {/* HEADER */}
            <div className="inventory-page-header">
                <div>
                    <h1>Quản lý tồn kho</h1>
                    <p>
                        Theo dõi số lượng sản phẩm tồn kho tại các kho hàng.
                    </p>
                </div>

                <Link
                    to="/admin/inventories/new"
                    className="inventory-primary-btn"
                >
                    <Plus size={18} />
                    Thêm tồn kho
                </Link>
            </div>

            {/* STATISTICS */}
            <div className="inventory-stats">
                <div className="inventory-stat-card">
                    <div className="inventory-stat-icon">
                        <Package size={21} />
                    </div>

                    <div>
                        <span>Tổng số bản ghi tồn kho</span>
                        <strong>{inventories.length}</strong>
                    </div>
                </div>

                <div className="inventory-stat-card">
                    <div className="inventory-stat-icon">
                        <Warehouse size={21} />
                    </div>

                    <div>
                        <span>Tổng số lượng tồn kho</span>
                        <strong>{totalQuantity}</strong>
                    </div>
                </div>

                <div className="inventory-stat-card">
                    <div className="inventory-stat-icon">
                        <Package size={21} />
                    </div>

                    <div>
                        <span>Số lượng đã đặt trước</span>
                        <strong>{totalReserved}</strong>
                    </div>
                </div>

                <div className="inventory-stat-card">
                    <div className="inventory-stat-icon">
                        <Package size={21} />
                    </div>

                    <div>
                        <span>Số lượng có thể bán</span>
                        <strong>{totalAvailable}</strong>
                    </div>
                </div>
            </div>

            {/* INVENTORY CONTENT */}
            <div className="inventory-content">
                <div className="inventory-toolbar">
                    <div className="inventory-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Tìm kiếm theo kho hàng, sản phẩm, phiên bản hoặc SKU..."
                            value={search}
                            onChange={handleSearch}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="inventory-message">
                        Đang tải danh sách tồn kho...
                    </div>
                ) : filteredInventories.length === 0 ? (
                    <div className="inventory-message">
                        Không tìm thấy bản ghi tồn kho nào.
                    </div>
                ) : (
                    <>
                        {/* INVENTORY TABLE */}
                        <div className="inventory-table-wrapper">
                            <table className="inventory-table">
                                <thead>
                                    <tr>
                                        <th>Mã tồn kho</th>
                                        <th>Kho hàng</th>
                                        <th>Sản phẩm</th>
                                        <th>Phiên bản</th>
                                        <th>SKU</th>
                                        <th>Số lượng</th>
                                        <th>Đã đặt trước</th>
                                        <th>Có thể bán</th>
                                        <th>Cập nhật lần cuối</th>
                                        <th>Thao tác</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {paginatedInventories.map((item) => (
                                        <tr key={item.id}>
                                            <td>{item.id}</td>

                                            <td>{item.warehouse_name}</td>

                                            <td>{item.product_name}</td>

                                            <td>{item.variant_name}</td>

                                            <td>{item.sku}</td>

                                            <td>{item.quantity}</td>

                                            <td>{item.reserved_quantity}</td>

                                            <td>
                                                {item.quantity -
                                                    item.reserved_quantity}
                                            </td>

                                            <td>
                                                {new Date(
                                                    item.updated_at
                                                ).toLocaleString('vi-VN')}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/admin/inventories/${item.id}`}
                                                    className="inventory-action-btn"
                                                    title="Xem chi tiết"
                                                >
                                                    <Eye size={17} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* PAGINATION */}
                        <div className="inventory-pagination">
                            <div className="inventory-pagination-info">
                                <span>
                                    Hiển thị <strong>{currentPage}</strong> / <strong>{totalPages}</strong> trang
                                </span>

                                <div className="inventory-page-size">
                                    <label htmlFor="inventory-page-size">
                                        Số mẫu mỗi trang:
                                    </label>

                                    <select
                                        id="inventory-page-size"
                                        value={pageSize}
                                        onChange={handlePageSizeChange}
                                    >
                                        {PAGE_SIZE_OPTIONS.map((size) => (
                                            <option key={size} value={size}>
                                                {size}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="inventory-pagination-controls">
                                <button
                                    type="button"
                                    className="inventory-page-btn"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage((page) => page - 1)
                                    }
                                    title="Trang trước"
                                    aria-label="Trang trước"
                                >
                                    <ChevronLeft size={17} />
                                </button>

                                {pageNumbers.map((page, index) =>
                                    page === '...' ? (
                                        <span
                                            key={`ellipsis-${index}`}
                                            className="inventory-page-ellipsis"
                                        >
                                            ...
                                        </span>
                                    ) : (
                                        <button
                                            key={page}
                                            type="button"
                                            className={`inventory-page-btn ${currentPage === page
                                                    ? 'active'
                                                    : ''
                                                }`}
                                            onClick={() =>
                                                setCurrentPage(page)
                                            }
                                        >
                                            {page}
                                        </button>
                                    )
                                )}

                                <button
                                    type="button"
                                    className="inventory-page-btn"
                                    disabled={currentPage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((page) => page + 1)
                                    }
                                    title="Trang sau"
                                    aria-label="Trang sau"
                                >
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default Inventories;
