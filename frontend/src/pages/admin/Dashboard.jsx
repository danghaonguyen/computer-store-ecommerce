import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Welcome to Admin Dashboard</p>

      <button onClick={() => navigate('/')}>
        Go to Customer Home
      </button>
    </div>
  );
}

export default Dashboard;