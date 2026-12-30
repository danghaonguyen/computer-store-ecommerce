
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { checkPaymentStatus } from '../../../services/customer/paymentService';

import './PaymentResult.css';

function PaymentResult() {
  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState('');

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
        <div className="payment-result-card payment-loading">
          <div className="payment-status-icon loading">
            <LoaderCircle size={38} />
          </div>

          <span className="payment-eyebrow">ZaloPay Payment</span>
          <h1>Verifying your payment</h1>
          <p>
            Please wait while we confirm your transaction.
            This may take a few moments.
          </p>

          <div className="payment-loading-bar">
            <span />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-result-page">
      <div className="payment-result-card">
        {error ? (
          <div className="payment-content">
            <div className="payment-status-icon error">
              <AlertCircle size={38} />
            </div>

            <span className="payment-eyebrow">ZaloPay Payment</span>
            <h1>Unable to verify payment</h1>
            <p className="payment-description">{error}</p>

            <div className="payment-actions">
              {transactionId && (
                <button
                  type="button"
                  className="payment-primary-button"
                  onClick={handleCheckPayment}
                  disabled={isChecking}
                >
                  <RefreshCw
                    size={17}
                    className={isChecking ? 'spinning' : ''}
                  />
                  {isChecking ? 'Checking...' : 'Try Again'}
                </button>
              )}

              <Link
                to="/orders"
                className="payment-secondary-button"
              >
                View My Orders <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        ) : payment?.payment_status === 'SUCCESS' ? (
          <div className="payment-content">
            <div className="payment-status-icon success">
              <CheckCircle2 size={42} />
            </div>

            <span className="payment-eyebrow">ZaloPay Payment</span>
            <span className="payment-status-label success-label">
              Payment confirmed
            </span>

            <h1>Payment successful!</h1>

            <p className="payment-description">
              Your payment has been completed successfully.
              Thank you for shopping with us!
            </p>

            <div className="payment-actions">
              <Link
                to="/orders"
                className="payment-primary-button"
              >
                View My Orders <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        ) : payment?.payment_status === 'FAILED' ? (
          <div className="payment-content">
            <div className="payment-status-icon failed">
              <XCircle size={42} />
            </div>

            <span className="payment-eyebrow">ZaloPay Payment</span>
            <span className="payment-status-label failed-label">
              Payment unsuccessful
            </span>

            <h1>Payment failed</h1>

            <p className="payment-description">
              Your payment could not be completed.
              Please visit your order details to try again.
            </p>

            <div className="payment-actions">
              <Link
                to="/orders"
                className="payment-primary-button"
              >
                View My Orders <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        ) : payment?.payment_status === 'PENDING' ? (
          <div className="payment-content">
            <div className="payment-status-icon pending">
              <Clock3 size={42} />
            </div>

            <span className="payment-eyebrow">ZaloPay Payment</span>
            <span className="payment-status-label pending-label">
              Awaiting confirmation
            </span>

            <h1>Payment is pending</h1>

            <p className="payment-description">
              Your payment is still being processed.
              Please check again in a moment.
              Your transaction has not been confirmed yet.
            </p>

            <div className="payment-actions">
              <button
                type="button"
                className="payment-primary-button"
                onClick={handleCheckPayment}
                disabled={isChecking}
              >
                <RefreshCw
                  size={17}
                  className={isChecking ? 'spinning' : ''}
                />
                {isChecking ? 'Checking...' : 'Check Payment Status'}
              </button>

              <Link
                to="/orders"
                className="payment-secondary-button"
              >
                View My Orders <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="payment-content">
            <div className="payment-status-icon error">
              <AlertCircle size={38} />
            </div>

            <span className="payment-eyebrow">ZaloPay Payment</span>
            <h1>Unknown payment status</h1>

            <p className="payment-description">
              We could not determine the current payment status.
              Please check your order details.
            </p>

            <div className="payment-actions">
              <Link
                to="/orders"
                className="payment-primary-button"
              >
                View My Orders <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        )}
      </div>

      <p className="payment-security-note">
        <span className="payment-security-dot" />
        Secure payment verification powered by ZaloPay
      </p>
    </div>
  );
}

export default PaymentResult;
