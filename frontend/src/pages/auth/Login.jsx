
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import authService from '../../services/authService';
import useAuthStore from '../../stores/authStore';
import toast from 'react-hot-toast';
import './Auth.css';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showRoleOptions, setShowRoleOptions] = useState(() => {
        const state = useAuthStore.getState();

        return (
            Boolean(state.accessToken) &&
            state.roles.includes('ADMIN') &&
            state.roles.includes('CUSTOMER')
        );
    });
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Bước 1: Đăng nhập
            const result = await authService.login(email, password);

            // Bước 2: Lưu token và roles để gọi API cần xác thực
            login(result.access_token, result.roles);

            // Bước 3: Lấy thông tin tài khoản từ GET /auth/me
            const user = await authService.getMe();

            // Bước 4: Lưu user vào Zustand
            useAuthStore.setState({ user });

            // Bước 5: Điều hướng theo role
            if (
                result.roles.includes('ADMIN') &&
                result.roles.includes('CUSTOMER')
            ) {
                setShowRoleOptions(true);
            } else if (result.roles.includes('ADMIN')) {
                navigate('/admin');
            } else {
                navigate('/');
            }

            toast.success('Đăng nhập thành công!');
        } catch (error) {
            const message =
                error.response?.data?.detail || 'Đăng nhập thất bại. Vui lòng thử lại.';

            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-brand">
                    <div className="brand-icon">CS</div>
                    <h1>COMPUTER<span>STORE</span></h1>
                    <p>Điểm đến lý tưởng cho các linh kiện máy tính.</p>
                </div>

                <div className="auth-card">
                    <div className="auth-heading">
                        <h2>Chào mừng trở lại!</h2>
                        <p>Đăng nhập để tiếp tục mua sắm.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label>Địa chỉ email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Nhập địa chỉ email"
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Mật khẩu</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Nhập mật khẩu"
                                required
                            />
                        </div>

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                        </button>
                    </form>

                    <div className="auth-switch">
                        Bạn chưa có tài khoản?
                        {' '}
                        <Link to="/register">Tạo tài khoản</Link>
                    </div>
                </div>

                <p className="auth-footer">
                    © 2026 Computer Store. Bảo lưu mọi quyền.
                </p>
            </div>

            {showRoleOptions && (
                <div className="role-modal-overlay">
                    <div className="role-modal">
                        <div className="role-modal-icon">
                            <span>CS</span>
                        </div>

                        <h2>Chào mừng trở lại!</h2>
                        <p className="role-modal-description">
                            Vui lòng chọn nơi bạn muốn tiếp tục.
                        </p>

                        <div className="role-selection">
                            <button
                                className="role-card admin-role"
                                onClick={() => navigate('/admin')}
                            >
                                <div className="role-card-icon">
                                    <svg viewBox="0 0 24 24" fill="none">
                                        <rect
                                            x="3" y="3" width="18" height="18"
                                            rx="4" stroke="currentColor"
                                            strokeWidth="1.7"
                                        />
                                        <path
                                            d="M3 9h18M9 21V9"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                        />
                                    </svg>
                                </div>

                                <div className="role-card-content">
                                    <strong>Trang quản trị</strong>
                                    <span>
                                        Quản lý sản phẩm, đơn hàng và người dùng
                                    </span>
                                </div>

                                <span className="role-arrow">→</span>
                            </button>

                            <button
                                className="role-card customer-role"
                                onClick={() => navigate('/')}
                            >
                                <div className="role-card-icon">
                                    <svg viewBox="0 0 24 24" fill="none">
                                        <path
                                            d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 8H6"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <circle cx="10" cy="21" r="1" fill="currentColor" />
                                        <circle cx="19" cy="21" r="1" fill="currentColor" />
                                    </svg>
                                </div>

                                <div className="role-card-content">
                                    <strong>Cửa hàng mua sắm</strong>
                                    <span>
                                        Khám phá sản phẩm và mua sắm trực tuyến
                                    </span>
                                </div>

                                <span className="role-arrow">→</span>
                            </button>
                        </div>

                        <p className="role-modal-footer">
                            Chọn một mục để tiếp tục
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Login;
