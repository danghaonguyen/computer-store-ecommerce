
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    RefreshCw,
    Eye,
    UserRound,
    ShieldCheck,
    ShieldBan,
    Users as UsersIcon,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminUserService from '../../../services/admin/adminUserService';
import './Users.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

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

function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [roleFilter, setRoleFilter] = useState('ALL');

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await adminUserService.getUsers();
            setUsers(data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
            toast.error(
                error.response?.data?.detail || 'Không thể tải danh sách người dùng!'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const availableRoles = useMemo(() => {
        return [...new Set(users.flatMap(user => user.roles || []))].sort();
    }, [users]);

    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const keyword = search.trim().toLowerCase();

            const matchesSearch =
                !keyword ||
                user.username?.toLowerCase().includes(keyword) ||
                user.email?.toLowerCase().includes(keyword) ||
                user.full_name?.toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === 'ALL' ||
                (statusFilter === 'ACTIVE' && user.is_active) ||
                (statusFilter === 'INACTIVE' && !user.is_active);

            const matchesRole =
                roleFilter === 'ALL' ||
                (user.roles || []).includes(roleFilter);

            return matchesSearch && matchesStatus && matchesRole;
        });
    }, [users, search, statusFilter, roleFilter]);

    const activeCount = users.filter(user => user.is_active).length;
    const inactiveCount = users.length - activeCount;

    // Pagination
    const totalItems = filteredUsers.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    const paginatedUsers = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;

        return filteredUsers.slice(startIndex, startIndex + pageSize);
    }, [filteredUsers, currentPage, pageSize]);

    const startItem = totalItems === 0
        ? 0
        : (currentPage - 1) * pageSize + 1;

    const endItem = Math.min(currentPage * pageSize, totalItems);

    const pageNumbers = getPageNumbers(currentPage, totalPages);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const handleSearchChange = (event) => {
        setSearch(event.target.value);
        setCurrentPage(1);
    };

    const handleStatusChange = (event) => {
        setStatusFilter(event.target.value);
        setCurrentPage(1);
    };

    const handleRoleChange = (event) => {
        setRoleFilter(event.target.value);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (event) => {
        setPageSize(Number(event.target.value));
        setCurrentPage(1);
    };

    return (
        <div className="users-page">
            <div className="users-header">
                <div>
                    <h1>User Management</h1>
                    <p>Quản lý tài khoản và phân quyền người dùng</p>
                </div>

                <button
                    className="users-refresh-btn"
                    onClick={fetchUsers}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Làm mới
                </button>
            </div>

            <div className="users-stats">
                <div className="users-stat-card">
                    <div className="users-stat-icon total">
                        <UsersIcon size={22} />
                    </div>
                    <div>
                        <span>Tổng người dùng</span>
                        <h3>{users.length}</h3>
                    </div>
                </div>

                <div className="users-stat-card">
                    <div className="users-stat-icon active">
                        <ShieldCheck size={22} />
                    </div>
                    <div>
                        <span>Đang hoạt động</span>
                        <h3>{activeCount}</h3>
                    </div>
                </div>

                <div className="users-stat-card">
                    <div className="users-stat-icon inactive">
                        <ShieldBan size={22} />
                    </div>
                    <div>
                        <span>Đã khóa</span>
                        <h3>{inactiveCount}</h3>
                    </div>
                </div>
            </div>

            <div className="users-content">
                <div className="users-toolbar">
                    <div className="users-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Tìm username, email hoặc họ tên..."
                            value={search}
                            onChange={handleSearchChange}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={handleStatusChange}
                    >
                        <option value="ALL">Tất cả trạng thái</option>
                        <option value="ACTIVE">Đang hoạt động</option>
                        <option value="INACTIVE">Đã khóa</option>
                    </select>

                    <select
                        value={roleFilter}
                        onChange={handleRoleChange}
                    >
                        <option value="ALL">Tất cả vai trò</option>
                        {availableRoles.map(role => (
                            <option key={role} value={role}>
                                {role}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="users-table-wrapper">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>Người dùng</th>
                                <th>Email</th>
                                <th>Số điện thoại</th>
                                <th>Vai trò</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="users-message">
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="users-message">
                                        Không tìm thấy người dùng.
                                    </td>
                                </tr>
                            ) : (
                                paginatedUsers.map(user => (
                                    <tr key={user.id}>
                                        <td>
                                            <div className="users-user-info">
                                                <div className="users-avatar">
                                                    <UserRound size={19} />
                                                </div>
                                                <div>
                                                    <strong>{user.full_name}</strong>
                                                    <span>@{user.username}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{user.email}</td>
                                        <td>{user.phone || '—'}</td>

                                        <td>
                                            <div className="users-roles">
                                                {(user.roles || []).map(role => (
                                                    <span
                                                        key={role}
                                                        className={`users-role ${role.toLowerCase()}`}
                                                    >
                                                        {role}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>

                                        <td>
                                            <span className={`users-status ${user.is_active ? 'active' : 'inactive'}`}>
                                                {user.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>

                                        <td>
                                            <Link
                                                to={`/admin/users/${user.id}`}
                                                className="users-action-btn"
                                                title="Xem chi tiết"
                                            >
                                                <Eye size={17} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {!loading && totalItems > 0 && (
                    <div className="users-pagination">
                        <div className="users-pagination-left">
                            <span>Hiển thị</span>

                            <select
                                value={pageSize}
                                onChange={handlePageSizeChange}
                            >
                                {PAGE_SIZE_OPTIONS.map(size => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>

                            <span>/ trang</span>
                        </div>

                        <div className="users-pagination-right">
                            <span className="users-pagination-range">
                                {startItem}–{endItem} / {totalItems}
                            </span>

                            <div className="users-pagination-controls">
                                <button
                                    className="users-pagination-btn"
                                    onClick={() => setCurrentPage(prev => prev - 1)}
                                    disabled={currentPage === 1}
                                    title="Trang trước"
                                >
                                    <ChevronLeft size={17} />
                                </button>

                                {pageNumbers.map((page, index) => (
                                    page === '...' ? (
                                        <span
                                            key={`ellipsis-${index}`}
                                            className="users-pagination-ellipsis"
                                        >
                                            ...
                                        </span>
                                    ) : (
                                        <button
                                            key={page}
                                            className={`users-pagination-btn users-pagination-number ${
                                                currentPage === page ? 'active' : ''
                                            }`}
                                            onClick={() => setCurrentPage(page)}
                                        >
                                            {page}
                                        </button>
                                    )
                                ))}

                                <button
                                    className="users-pagination-btn"
                                    onClick={() => setCurrentPage(prev => prev + 1)}
                                    disabled={currentPage === totalPages}
                                    title="Trang sau"
                                >
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {!loading && totalItems === 0 && (
                    <div className="users-footer">
                        Hiển thị 0 / {users.length} người dùng
                    </div>
                )}
            </div>
        </div>
    );
}

export default Users;
