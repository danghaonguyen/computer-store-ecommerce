
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Save,
    Pencil,
    X,
    ShieldCheck,
    ShieldBan
} from 'lucide-react';
import { toast } from 'react-toastify';

import adminUserService from '../../../services/admin/adminUserService';
import './UserDetail.css';

const AVAILABLE_ROLES = ['ADMIN', 'CUSTOMER'];

function UserDetail() {
    const { id } = useParams();

    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);

    const [selectedRoles, setSelectedRoles] = useState([]);
    const [isSavingRoles, setIsSavingRoles] = useState(false);

    const fetchUser = async () => {
        try {
            setLoading(true);

            const data = await adminUserService.getUserDetail(id);

            setUser(data);

            setFormData({
                username: data.username || '',
                email: data.email || '',
                full_name: data.full_name || '',
                phone: data.phone || ''
            });

            setSelectedRoles(data.roles || []);
        } catch (error) {
            console.error('Failed to fetch user:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể tải thông tin người dùng!'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEdit = () => {
        setEditing(true);
    };

    const handleCancelEdit = () => {
        setFormData({
            username: user.username || '',
            email: user.email || '',
            full_name: user.full_name || '',
            phone: user.phone || ''
        });

        setSelectedRoles(user.roles || []);
        setEditing(false);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            const payload = {
                username: formData.username.trim(),
                email: formData.email.trim(),
                full_name: formData.full_name.trim(),
                phone: formData.phone.trim() || null
            };

            const updatedUser = await adminUserService.updateUser(
                id,
                payload
            );

            setUser(prev => ({
                ...prev,
                ...updatedUser
            }));

            setFormData({
                username: updatedUser.username || '',
                email: updatedUser.email || '',
                full_name: updatedUser.full_name || '',
                phone: updatedUser.phone || ''
            });

            toast.success('Cập nhật thông tin người dùng thành công!');
        } catch (error) {
            console.error('Failed to update user:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật người dùng!'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleRoleChange = (role) => {
        if (!editing || isSavingRoles) return;

        setSelectedRoles(prev =>
            prev.includes(role)
                ? prev.filter(item => item !== role)
                : [...prev, role]
        );
    };

    const handleUpdateRoles = async () => {
        if (!editing || isSavingRoles) return;

        try {
            setIsSavingRoles(true);

            const updatedUser = await adminUserService.updateUserRoles(
                id,
                selectedRoles
            );

            setUser(prev => ({
                ...prev,
                ...updatedUser
            }));

            setSelectedRoles(updatedUser.roles || []);

            toast.success('Cập nhật quyền người dùng thành công!');
        } catch (error) {
            console.error('Failed to update roles:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật quyền người dùng!'
            );
        } finally {
            setIsSavingRoles(false);
        }
    };

    const handleUpdateStatus = async () => {
        const newStatus = !user.is_active;

        const message = newStatus
            ? 'Bạn có muốn mở khóa tài khoản này?'
            : 'Bạn có muốn khóa tài khoản này?';

        if (!window.confirm(message)) return;

        try {
            const updatedUser = await adminUserService.updateUserStatus(
                id,
                newStatus
            );

            setUser(prev => ({
                ...prev,
                ...updatedUser
            }));

            toast.success(
                newStatus
                    ? 'Đã mở khóa tài khoản!'
                    : 'Đã khóa tài khoản!'
            );
        } catch (error) {
            console.error('Failed to update status:', error);

            toast.error(
                error.response?.data?.detail ||
                'Không thể cập nhật trạng thái!'
            );
        }
    };

    const hasRoleChanges =
        JSON.stringify([...selectedRoles].sort()) !==
        JSON.stringify([...(user?.roles || [])].sort());

    if (loading) {
        return (
            <div className="user-detail-message">
                Đang tải thông tin...
            </div>
        );
    }

    if (!user) {
        return (
            <div className="user-detail-message">
                Không tìm thấy người dùng.
                <Link to="/admin/users">Quay lại danh sách</Link>
            </div>
        );
    }

    return (
        <div className="user-detail-page">
            {/* Header */}
            <div className="user-detail-header">
                <div>
                    <h1>User Details</h1>
                    <p>Thông tin và quản lý tài khoản người dùng</p>
                </div>

                <div className="user-detail-actions">
                    <Link to="/admin/users" className="user-back-link">
                        <ArrowLeft size={18} />
                        Quay lại danh sách
                    </Link>

                    {!editing ? (
                        <button
                            type="button"
                            className="user-edit-btn"
                            onClick={handleEdit}
                        >
                            <Pencil size={17} />
                            Chỉnh sửa
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="user-cancel-btn"
                            onClick={handleCancelEdit}
                            disabled={saving || isSavingRoles}
                        >
                            <X size={17} />
                            Hủy
                        </button>
                    )}
                </div>
            </div>

            <div className="user-detail-card">
                {/* Profile */}
                <div className="user-detail-profile">
                    <div className="user-detail-avatar">
                        {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>

                    <div>
                        <h2>{user.full_name}</h2>
                        <p>@{user.username}</p>
                    </div>

                    <span
                        className={`user-detail-status ${user.is_active ? 'active' : 'inactive'
                            }`}
                    >
                        {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                </div>

                {/* Personal Information */}
                <form onSubmit={handleUpdate}>
                    <div className="user-detail-section">
                        <h3>Thông tin cá nhân</h3>

                        <div className="user-detail-grid">
                            <div className="user-detail-field">
                                <label>Username</label>
                                <input
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    disabled={!editing || saving}
                                    minLength={3}
                                    maxLength={50}
                                    required
                                />
                            </div>

                            <div className="user-detail-field">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    disabled={!editing || saving}
                                    required
                                />
                            </div>

                            <div className="user-detail-field">
                                <label>Họ và tên</label>
                                <input
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    disabled={!editing || saving}
                                    maxLength={150}
                                    required
                                />
                            </div>

                            <div className="user-detail-field">
                                <label>Số điện thoại</label>
                                <input
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    disabled={!editing || saving}
                                    maxLength={20}
                                />
                            </div>
                        </div>
                    </div>

                    {editing && (
                        <div className="user-detail-form-actions">
                            <button
                                type="button"
                                className="user-cancel-btn"
                                onClick={handleCancelEdit}
                                disabled={saving || isSavingRoles}
                            >
                                Hủy
                            </button>

                            <button
                                type="submit"
                                className="user-save-btn"
                                disabled={saving || isSavingRoles}
                            >
                                <Save size={17} />
                                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                            </button>
                        </div>
                    )}
                </form>

                {/* Role Management */}
                <div className="user-detail-section">
                    <div className="user-role-header">
                        <div>
                            <h3>Phân quyền</h3>
                            <p>Quản lý quyền truy cập của tài khoản</p>
                        </div>
                    </div>

                    <div className="user-role-options">
                        {AVAILABLE_ROLES.map(role => (
                            <label
                                key={role}
                                className={`user-role-option ${!editing ? 'disabled' : ''
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedRoles.includes(role)}
                                    onChange={() => handleRoleChange(role)}
                                    disabled={!editing || isSavingRoles}
                                />

                                <span>{role}</span>
                            </label>
                        ))}
                    </div>

                    <div className="user-role-current">
                        <span>Roles hiện tại:</span>

                        <div className="user-detail-roles">
                            {user.roles?.length > 0 ? (
                                user.roles.map(role => (
                                    <span
                                        key={role}
                                        className={`user-detail-role ${role.toLowerCase()}`}
                                    >
                                        {role}
                                    </span>
                                ))
                            ) : (
                                <span>Chưa được phân quyền</span>
                            )}
                        </div>
                    </div>

                    {editing && (
                        <div className="user-detail-form-actions">
                            <button
                                type="button"
                                className="user-save-roles-btn"
                                onClick={handleUpdateRoles}
                                disabled={
                                    !hasRoleChanges ||
                                    isSavingRoles ||
                                    saving
                                }
                            >
                                <Save size={17} />
                                {isSavingRoles
                                    ? 'Đang lưu...'
                                    : 'Lưu phân quyền'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Account Status */}
                <div className="user-detail-section user-account-section">
                    <h3>Trạng thái tài khoản</h3>

                    <div className="user-account-status">
                        <div>
                            <strong>
                                {user.is_active
                                    ? 'Tài khoản đang hoạt động'
                                    : 'Tài khoản đã bị khóa'}
                            </strong>

                            <p>
                                {user.is_active
                                    ? 'Người dùng hiện có thể sử dụng tài khoản.'
                                    : 'Người dùng hiện không thể sử dụng tài khoản.'}
                            </p>
                        </div>

                        <button
                            type="button"
                            className={
                                user.is_active
                                    ? 'user-lock-btn'
                                    : 'user-unlock-btn'
                            }
                            onClick={handleUpdateStatus}
                            disabled={saving || isSavingRoles}
                        >
                            {user.is_active ? (
                                <>
                                    <ShieldBan size={17} />
                                    Khóa tài khoản
                                </>
                            ) : (
                                <>
                                    <ShieldCheck size={17} />
                                    Mở khóa
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Verification Status */}
                <div className="user-detail-section">
                    <h3>Xác minh tài khoản</h3>

                    <span
                        className={`user-verified-status ${user.is_verified ? 'verified' : 'unverified'
                            }`}
                    >
                        {user.is_verified
                            ? 'Đã xác minh'
                            : 'Chưa xác minh'}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default UserDetail;
