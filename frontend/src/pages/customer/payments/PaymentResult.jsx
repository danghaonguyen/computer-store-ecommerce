
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import { checkPaymentStatus } from '../../../services/customer/paymentService';

import './PaymentResult.css';

function PaymentResult() {
  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState('');

  // Keep the transaction ID in state even after clearing sessionStorage.
  const [transactionId] = useState(() =>
    sessionStorage.getItem('payment_transaction_id')
  );

  const handleCheckPayment = useCallback(async () => {
    if (!transactionId) {
      setError('Transaction information was not found.');
      setIsLoading(false);
      return;
    }

    try {
      setIsChecking(true);
      setError('');

      const result = await checkPaymentStatus(transactionId);

      setPayment(result);

      if (
        result.payment_status === 'SUCCESS' ||
        result.payment_status === 'FAILED'
      ) {
        sessionStorage.removeItem('payment_transaction_id');
      }
    } catch (error) {
      const detail = error.response?.data?.detail;

      let message = 'Unable to check payment status. Please try again.';

      if (typeof detail === 'string') {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail.map((item) => item.msg).join(', ');
      }

      setError(message);
      toast.error('Unable to check payment status.');
    } finally {
      setIsLoading(false);
      setIsChecking(false);
    }
  }, [transactionId]);

  useEffect(() => {
    handleCheckPayment();
  }, [handleCheckPayment]);

  if (isLoading) {
    return (
      <div className="payment-result-page">
        <div className="payment-result-card">
          <h1>Checking Payment...</h1>
          <p>Please wait while we verify your transaction.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-result-page">
      <div className="payment-result-card">
        {error ? (
          <>
            <h1>Unable to Verify Payment</h1>
            <p>{error}</p>

            <button
              type="button"
              onClick={handleCheckPayment}
              disabled={isChecking}
            >
              {isChecking ? 'Checking...' : 'Try Again'}
            </button>

            <Link to="/orders">View My Orders</Link>
          </>
        ) : payment?.payment_status === 'SUCCESS' ? (
          <>
            <h1>Payment Successful!</h1>
            <p>Your payment has been completed successfully.</p>

            <p>
              Transaction ID: <strong>{transactionId}</strong>
            </p>

            <Link to="/orders">View My Orders</Link>
          </>
        ) : payment?.payment_status === 'FAILED' ? (
          <>
            <h1>Payment Failed</h1>
            <p>
              {payment.transactions?.find(
                (item) => item.id === Number(transactionId)
              )?.gateway_response
                ? 'Your payment was rejected by the payment provider.'
                : 'Your payment could not be completed.'}
            </p>

            <p>
              Transaction ID: <strong>{transactionId}</strong>
            </p>

            <Link to="/orders">View My Orders</Link>
          </>
        ) : (
          <>
            <h1>Payment Pending</h1>
            <p>
              Your payment is still being processed.
              Please check again later.
            </p>

            <p>
              Transaction ID: <strong>{transactionId}</strong>
            </p>

            <button
              type="button"
              onClick={handleCheckPayment}
              disabled={isChecking}
            >
              {isChecking ? 'Checking...' : 'Check Payment Status'}
            </button>

            <Link to="/orders">View My Orders</Link>
          </>
        )}
      </div>
    </div>
  );
}

export default PaymentResult;
