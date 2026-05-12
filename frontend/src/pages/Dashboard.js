import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Pill, ShoppingBag, Clock, TrendingUp, ArrowRight, Truck, CreditCard, PackageCheck } from 'lucide-react';

const Dashboard = () => {
  const { user, token, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [recentRequests, setRecentRequests] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = React.useCallback(async () => {
    if (!token) return;

    try {
      const [requestsRes, ordersRes, recommendationsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/requests/user', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/orders/user/all', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/recommendations/personalized', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      
      setRecentRequests(requestsRes.data.slice(0, 5));
      setRecentOrders(ordersRes.data.slice(0, 3));
      setRecommendations(recommendationsRes.data);
      setStats({
        totalRequests: requestsRes.data.length,
        pendingRequests: requestsRes.data.filter(r => r.status === 'pending').length,
        approvedRequests: requestsRes.data.filter(r => r.status === 'approved').length,
        paidOrders: ordersRes.data.filter(order => order.paymentStatus === 'paid').length,
        activeDeliveries: ordersRes.data.filter(order => order.paymentStatus === 'paid' && order.deliveryStatus !== 'delivered').length
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate('/', { state: { openModal: 'login' }, replace: true });
      return;
    }

    fetchDashboardData();
  }, [authLoading, user, fetchDashboardData, navigate]);

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  const formatStatus = (status) => String(status || 'pending').replaceAll('_', ' ');

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pharmacy-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-pharmacy-600 to-pharmacy-700 rounded-xl shadow-lg p-8 mb-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-pharmacy-100">Your health is our priority. Browse and request medicines with ease.</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Requests</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalRequests || 0}</p>
            </div>
            <ShoppingBag className="w-10 h-10 text-pharmacy-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Pending Requests</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pendingRequests || 0}</p>
            </div>
            <Clock className="w-10 h-10 text-yellow-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Approved Requests</p>
              <p className="text-2xl font-bold text-green-600">{stats.approvedRequests || 0}</p>
            </div>
            <Pill className="w-10 h-10 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Paid Orders</p>
              <p className="text-2xl font-bold text-blue-600">{stats.paidOrders || 0}</p>
            </div>
            <CreditCard className="w-10 h-10 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Active Deliveries</p>
              <p className="text-2xl font-bold text-indigo-600">{stats.activeDeliveries || 0}</p>
            </div>
            <Truck className="w-10 h-10 text-indigo-600" />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Requests */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">Recent Requests</h2>
            <Link to="/my-requests" className="text-pharmacy-600 hover:text-pharmacy-700 text-sm flex items-center">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div>
            {recentRequests.length > 0 ? (
              <div className="divide-y">
                {recentRequests.map((request) => (
                  <div key={request._id} className="px-6 py-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-800">{request.tabletId?.name}</p>
                        <p className="text-sm text-gray-500">
                          Requested on {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusBadge(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No requests yet. Start browsing medicines!
              </div>
            )}
          </div>
        </div>
        
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center">
              <PackageCheck className="w-5 h-5 mr-2 text-pharmacy-600" />
              Recent Orders
            </h2>
          </div>
          <div>
            {recentOrders.length > 0 ? (
              <div className="divide-y">
                {recentOrders.map((order) => (
                  <Link to={`/track-order/${order._id}`} key={order._id}>
                    <div className="px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <p className="font-medium text-gray-800">{order.requestId?.tabletId?.name}</p>
                          <p className="text-sm text-gray-500">Order #{order._id.slice(-8).toUpperCase()}</p>
                          <p className="text-xs text-gray-500 capitalize mt-1">{formatStatus(order.deliveryStatus)}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          order.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {formatStatus(order.paymentStatus)}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Approved requests become orders after payment.
              </div>
            )}
          </div>
        </div>
        
        {/* Recommendations */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-pharmacy-600" />
              Recommended for You
            </h2>
          </div>
          <div>
            {recommendations.length > 0 ? (
              <div className="divide-y">
                {recommendations.map((tablet) => (
                  <Link to={`/tablets/${tablet._id}`} key={tablet._id}>
                    <div className="px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-800">{tablet.name}</p>
                          <p className="text-sm text-gray-500">{tablet.category}</p>
                        </div>
                        <p className="text-pharmacy-600 font-semibold">${tablet.price}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Browse medicines to get personalized recommendations
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="mt-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              to="/tablets"
              className="bg-pharmacy-50 text-pharmacy-700 p-4 rounded-lg text-center hover:bg-pharmacy-100 transition-colors"
            >
              <Pill className="w-8 h-8 mx-auto mb-2" />
              <span>Browse Medicines</span>
            </Link>
            <Link
              to="/my-requests"
              className="bg-blue-50 text-blue-700 p-4 rounded-lg text-center hover:bg-blue-100 transition-colors"
            >
              <ShoppingBag className="w-8 h-8 mx-auto mb-2" />
              <span>My Requests</span>
            </Link>
            {recentOrders[0] && (
              <Link
                to={`/track-order/${recentOrders[0]._id}`}
                className="bg-indigo-50 text-indigo-700 p-4 rounded-lg text-center hover:bg-indigo-100 transition-colors"
              >
                <Truck className="w-8 h-8 mx-auto mb-2" />
                <span>Track Order</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
