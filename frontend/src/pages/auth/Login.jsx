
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

            toast.success('Login successful');
        } catch (error) {
            const message =
                error.response?.data?.detail || 'Login failed';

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
                    <p>Your ultimate destination for PC components.</p>
                </div>

                <div className="auth-card">
                    <div className="auth-heading">
                        <h2>Welcome back</h2>
                        <p>Sign in to continue shopping.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label>Email address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                            />
                        </div>

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="auth-switch">
                        Don't have an account?
                        {' '}
                        <Link to="/register">Create account</Link>
                    </div>
                </div>

                <p className="auth-footer">
                    © 2026 Computer Store. All rights reserved.
                </p>
            </div>

            {showRoleOptions && (
                <div className="role-modal-overlay">
                    <div className="role-modal">
                        <div className="role-modal-icon">
                            <span>CS</span>
                        </div>

                        <h2>Welcome back!</h2>
                        <p className="role-modal-description">
                            Choose how you want to continue.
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
                                    <strong>Admin Dashboard</strong>
                                    <span>
                                        Manage products, orders and users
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
                                    <strong>Customer Store</strong>
                                    <span>
                                        Discover products and shop online
                                    </span>
                                </div>

                                <span className="role-arrow">→</span>
                            </button>
                        </div>

                        <p className="role-modal-footer">
                            Select a destination to continue
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Login;
