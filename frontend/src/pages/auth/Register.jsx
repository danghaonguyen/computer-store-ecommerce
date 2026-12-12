
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import toast from 'react-hot-toast';
import './Auth.css';

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        full_name: '',
        phone: ''
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error('Mật khẩu xác nhận không khớp.');
            return;
        }

        setLoading(true);

        try {
            const { confirmPassword, ...userData } = formData;

            await authService.register({
                ...userData,
                phone: userData.phone || null
            });

            toast.success('Đăng ký tài khoản thành công. Vui lòng đăng nhập!');
            navigate('/login');
        } catch (error) {
            const detail = error.response?.data?.detail;

            const messages = {
                'Email already registered': 'Email này đã được đăng ký.',
                'Username already taken': 'Tên đăng nhập này đã được sử dụng.'
            };

            toast.error(
                messages[detail] || detail || 'Đăng ký thất bại. Vui lòng thử lại.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container register-container">
                <div className="auth-brand">
                    <div className="brand-icon">CS</div>
                    <h1>COMPUTER<span>STORE</span></h1>
                    <p>Xây dựng bộ máy của bạn. Nâng tầm trải nghiệm.</p>
                </div>

                <div className="auth-card register-card">
                    <div className="auth-heading">
                        <h2>Tạo tài khoản</h2>
                        <p>Tham gia Computer Store và bắt đầu mua sắm.</p>
                    </div>

                    <form
                        className="register-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="auth-field">
                            <label>Họ và tên</label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                placeholder="Nhập họ và tên"
                                maxLength={50}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Tên đăng nhập</label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="Từ 3 - 50 ký tự"
                                minLength={3}
                                maxLength={50}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Địa chỉ email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="example@email.com"
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>
                                Số điện thoại <span>(Không bắt buộc)</span>
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Nhập số điện thoại"
                                maxLength={20}
                            />
                        </div>

                        <div className="auth-field">
                            <label>Mật khẩu</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Từ 5 - 20 ký tự"
                                minLength={5}
                                maxLength={20}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Xác nhận mật khẩu</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Nhập lại mật khẩu"
                                required
                            />
                        </div>

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
                        </button>
                    </form>

                    <div className="auth-switch">
                        Bạn đã có tài khoản?
                        {' '}
                        <Link to="/login">Đăng nhập</Link>
                    </div>
                </div>

                <p className="auth-footer">
                    © 2026 Computer Store. Bảo lưu mọi quyền.
                </p>
            </div>
        </div>
    );
}

export default Register;
