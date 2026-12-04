
import { useState } from 'react';
import authService from '../../services/authService';
import useAuthStore from '../../stores/authStore';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showRoleOptions, setShowRoleOptions] = useState(false);
    const navigate = useNavigate();

    const login = useAuthStore((state) => state.login);


    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const result = await authService.login(email, password);

            login(result.access_token, result.roles);

            toast.success('Login successful');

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

        } catch (error) {

            const message = error.response?.data?.detail || 'Login failed';
            toast.error(message)
        }
    };


    return (
        <div >
            <h1>Login</h1>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                    />
                </div>

                <button type="submit">Login</button>
            </form>


            {showRoleOptions && (
                <div>
                    <h2>Choose your destination</h2>

                    <button onClick={() => navigate('/admin')}>
                        Admin Dashboard
                    </button>

                    <button onClick={() => navigate('/')}>
                        Customer Home
                    </button>
                </div>
            )}
        </div>



    );
}

export default Login;
