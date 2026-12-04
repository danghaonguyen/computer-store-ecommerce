import { Outlet } from 'react-router-dom';
import CustomerHeader from './CustomerHeader';
import CustomerFooter from './CustomerFooter';

function CustomerLayout() {
  return (
    <div className="customer-layout">
      <CustomerHeader />

      <main className="customer-main">
        <Outlet />
      </main>

      <CustomerFooter />
    </div>
  );
}

export default CustomerLayout;