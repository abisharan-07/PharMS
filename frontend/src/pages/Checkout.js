import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { CreditCard, Lock, Shield } from 'lucide-react';

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const requestId = searchParams.get('requestId');

  const fetchOrderDetails = React.useCallback(async () => {
    try {
      // First get the request details
      const requestRes = await axios.get(`http://localhost:5000/api/requests/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const request = requestRes.data.find(r => r._id === requestId);
      
      if (!request || request.status !== 'approved') {
        navigate('/my-requests');
        return;
      }
      
      setOrder({
        requestId: request._id,
        tabletName: request.tabletId?.name,
        amount: request.tabletId?.price,
        tabletId: request.tabletId?._id
      });
    } catch (error) {
      console.error('Error fetching order details:', error);
      navigate('/my-requests');
    } finally {
      setLoading(false);
    }
  }, [requestId, token, navigate]);

  useEffect(() => {
    if (!requestId || !token) {
      navigate('/my-requests');
      return;
    }
    fetchOrderDetails();
  }, [requestId, token, navigate, fetchOrderDetails]);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      // First create an order
      const orderRes = await axios.post(
        'http://localhost:5000/api/orders/create',
        { requestId, amount: order.amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      await axios.post(
        'http://localhost:5000/api/payments/demo-confirm',
        { orderId: orderRes.data.orderId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('Payment successful! Your order has been confirmed.');
      navigate(`/track-order/${orderRes.data.orderId}`);
    } catch (error) {
      console.error('Payment processing error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pharmacy-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No order found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between pb-3 border-b">
                <span className="text-gray-600">{order.tabletName}</span>
                <span className="font-medium">${order.amount}</span>
              </div>
              <div className="flex justify-between pb-3 border-b">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium text-green-600">Free</span>
              </div>
              <div className="flex justify-between pt-3">
                <span className="text-lg font-semibold text-gray-800">Total</span>
                <span className="text-2xl font-bold text-pharmacy-600">${order.amount}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Payment Section */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <CreditCard className="w-5 h-5 mr-2 text-pharmacy-600" />
              Payment
            </h2>
            
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Demo payment mode</p>
              <p className="text-sm text-gray-700">
                This confirms payment immediately for local project testing.
              </p>
            </div>
            
            <button
              onClick={handlePayment}
              disabled={processing}
              className="w-full bg-pharmacy-600 text-white py-3 rounded-lg font-semibold hover:bg-pharmacy-700 transition-colors disabled:bg-gray-400 flex items-center justify-center"
            >
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Pay ${order.amount}
                </>
              )}
            </button>
            
            <div className="mt-4 flex items-center justify-center text-xs text-gray-500">
              <Shield className="w-3 h-3 mr-1" />
              Demo payment confirmation for this project build
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
