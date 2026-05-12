import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package, Truck, CheckCircle, Clock, MapPin } from 'lucide-react';

const OrderTracking = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = React.useCallback(async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/delivery/track/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    fetchOrder();
    // Poll for updates every 30 seconds
    const interval = setInterval(fetchOrder, 30000);
    return () => clearInterval(interval);
  }, [fetchOrder]);

  const statusSteps = [
    { status: 'confirmed', label: 'Order Confirmed', icon: CheckCircle, description: 'Your order has been received' },
    { status: 'packed', label: 'Packed', icon: Package, description: 'Your items are being packed' },
    { status: 'shipped', label: 'Shipped', icon: Truck, description: 'Your order is on the way' },
    { status: 'out_for_delivery', label: 'Out for Delivery', icon: Truck, description: 'Delivery agent is on the way' },
    { status: 'delivered', label: 'Delivered', icon: CheckCircle, description: 'Order delivered successfully' }
  ];

  const getCurrentStepIndex = () => {
    return statusSteps.findIndex(step => step.status === order?.deliveryStatus);
  };

  const getEstimatedDelivery = () => {
    if (!order?.createdAt) return 'Processing';
    const created = new Date(order.createdAt);
    const estimated = new Date(created);
    estimated.setDate(created.getDate() + 5);
    return estimated.toLocaleDateString();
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
        <p className="text-gray-600">Order not found</p>
      </div>
    );
  }

  const currentStepIndex = getCurrentStepIndex();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Track Your Order</h1>
        <p className="text-gray-600">Order #{order._id.slice(-8).toUpperCase()}</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tracking Timeline */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-6">Delivery Progress</h2>
            
            <div className="relative">
              {statusSteps.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                
                return (
                  <div key={step.status} className="flex mb-8 last:mb-0">
                    <div className="flex flex-col items-center mr-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isCompleted ? 'bg-pharmacy-600 text-white' : 'bg-gray-200 text-gray-500'
                      } ${isCurrent ? 'ring-4 ring-pharmacy-200' : ''}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      {index < statusSteps.length - 1 && (
                        <div className={`w-0.5 h-12 mt-2 ${
                          isCompleted ? 'bg-pharmacy-600' : 'bg-gray-200'
                        }`} />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center mb-1">
                        <h3 className={`font-semibold ${isCompleted ? 'text-gray-800' : 'text-gray-500'}`}>
                          {step.label}
                        </h3>
                        {isCurrent && (
                          <span className="ml-2 bg-pharmacy-100 text-pharmacy-700 text-xs px-2 py-0.5 rounded-full">
                            Current
                          </span>
                        )}
                      </div>
                      <p className={`text-sm ${isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>
                        {step.description}
                      </p>
                      {isCurrent && (
                        <p className="text-xs text-pharmacy-600 mt-1">
                          Estimated: {getEstimatedDelivery()}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Tracking Updates */}
          {order.trackingUpdates && order.trackingUpdates.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-pharmacy-600" />
                Recent Updates
              </h2>
              <div className="space-y-3">
                {order.trackingUpdates.slice().reverse().map((update, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 mt-2 rounded-full bg-pharmacy-600"></div>
                    <div>
                      <p className="text-gray-800 font-medium capitalize">{update.status}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(update.timestamp).toLocaleString()}
                      </p>
                      {update.location && (
                        <p className="text-xs text-gray-400 flex items-center mt-1">
                          <MapPin className="w-3 h-3 mr-1" />
                          {update.location}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Order Details */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Order Details</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Order Date:</span>
                <span className="text-gray-800">
                  {new Date(order.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Amount:</span>
                <span className="text-pharmacy-600 font-semibold">${order.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Status:</span>
                <span className={`font-medium ${
                  order.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {order.paymentStatus === 'paid' ? 'Paid ✓' : 'Pending'}
                </span>
              </div>
            </div>
          </div>
          
          {/* Need Help */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold text-gray-800 mb-3">Need Help?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Having trouble with your order? Contact our support team.
            </p>
            <button className="w-full bg-pharmacy-600 text-white px-4 py-2 rounded-lg hover:bg-pharmacy-700">
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;