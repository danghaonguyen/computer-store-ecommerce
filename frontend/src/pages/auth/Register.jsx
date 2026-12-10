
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
            toast.error('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const { confirmPassword, ...userData } = formData;

            await authService.register({
                ...userData,
                phone: userData.phone || null
            });

            toast.success('Registration successful. Please sign in.');
            navigate('/login');
        } catch (error) {
            const detail = error.response?.data?.detail;

            const messages = {
                'Email already registered': 'Email already registered',
                'Username already taken': 'Username already taken'
            };

            toast.error(messages[detail] || detail || 'Registration failed');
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
                    <p>Build your setup. Upgrade your experience.</p>
                </div>

                <div className="auth-card register-card">
                    <div className="auth-heading">
                        <h2>Create an account</h2>
                        <p>Join Computer Store and start shopping.</p>
                    </div>

                    <form
                        className="register-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="auth-field">
                            <label>Full name</label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                placeholder="Your full name"
                                maxLength={50}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Username</label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="3 - 50 characters"
                                minLength={3}
                                maxLength={50}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Email address</label>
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
                                Phone number <span>(Optional)</span>
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Your phone number"
                                maxLength={20}
                            />
                        </div>

                        <div className="auth-field">
                            <label>Password</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="5 - 20 characters"
                                minLength={5}
                                maxLength={20}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Confirm password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Re-enter your password"
                                required
                            />
                        </div>

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <div className="auth-switch">
                        Already have an account?
                        {' '}
                        <Link to="/login">Sign in</Link>
                    </div>
                </div>

                <p className="auth-footer">
                    © 2026 Computer Store. All rights reserved.
                </p>
            </div>
        </div>
    );
}

export default Register;
