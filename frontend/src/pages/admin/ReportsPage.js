import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { Download, TrendingUp, Users, DollarSign, Package } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const ReportsPage = () => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [salesData, setSalesData] = useState(null);
  const [popularMedicines, setPopularMedicines] = useState([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const fetchDashboardStats = React.useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/reports/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboardStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  }, [token]);

  const fetchSalesData = React.useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (dateRange.start) params.append('startDate', dateRange.start);
      if (dateRange.end) params.append('endDate', dateRange.end);
      
      const response = await axios.get(`http://localhost:5000/api/reports/sales?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSalesData(response.data);
    } catch (error) {
      console.error('Error fetching sales data:', error);
    } finally {
      setLoading(false);
    }
  }, [token, dateRange.start, dateRange.end]);

  const fetchPopularMedicines = React.useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/reports/popular-medicines', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPopularMedicines(response.data);
    } catch (error) {
      console.error('Error fetching popular medicines:', error);
    }
  }, [token]);

  useEffect(() => {
    fetchDashboardStats();
    fetchSalesData();
    fetchPopularMedicines();
  }, [fetchDashboardStats, fetchSalesData, fetchPopularMedicines]);

  const handleDateRangeChange = () => {
    fetchSalesData();
  };

  const exportCSV = () => {
    if (!salesData?.salesData) return;
    
    const headers = ['Date', 'Sales Amount', 'Order Count'];
    const rows = salesData.salesData.map(day => [day._id, day.totalSales, day.orderCount]);
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pharmacy-600"></div>
      </div>
    );
  }

  const barChartData = {
    labels: salesData?.salesData?.map(d => d._id) || [],
    datasets: [
      {
        label: 'Sales ($)',
        data: salesData?.salesData?.map(d => d.totalSales) || [],
        backgroundColor: 'rgba(16, 185, 129, 0.6)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 1
      }
    ]
  };

  const pieChartData = {
    labels: popularMedicines?.map(m => m.tablet?.name) || [],
    datasets: [
      {
        data: popularMedicines?.map(m => m.count) || [],
        backgroundColor: [
          '#10b981', '#3b82f6', '#ef4444', '#f59e0b', '#8b5cf6',
          '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
        ]
      }
    ]
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Analytics & Reports</h1>
        <button
          onClick={exportCSV}
          className="flex items-center bg-pharmacy-600 text-white px-4 py-2 rounded-lg hover:bg-pharmacy-700"
        >
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </button>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-800">
                ${dashboardStats?.stats?.monthlyRevenue?.toLocaleString() || 0}
              </p>
              <p className="text-xs text-gray-400 mt-1">This month</p>
            </div>
            <DollarSign className="w-10 h-10 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Orders</p>
              <p className="text-2xl font-bold text-gray-800">
                {dashboardStats?.stats?.totalOrders || 0}
              </p>
              <p className="text-xs text-gray-400 mt-1">All time</p>
            </div>
            <Package className="w-10 h-10 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Users</p>
              <p className="text-2xl font-bold text-gray-800">
                {dashboardStats?.stats?.totalUsers || 0}
              </p>
            </div>
            <Users className="w-10 h-10 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between">
            <div>
              <p className="text-gray-500 text-sm">Pending Requests</p>
              <p className="text-2xl font-bold text-yellow-600">
                {dashboardStats?.stats?.pendingRequests || 0}
              </p>
            </div>
            <TrendingUp className="w-10 h-10 text-yellow-500" />
          </div>
        </div>
      </div>
      
      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow p-4 mb-8">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="border border-gray-300 rounded-lg p-2"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="border border-gray-300 rounded-lg p-2"
            />
          </div>
          <button
            onClick={handleDateRangeChange}
            className="bg-pharmacy-600 text-white px-4 py-2 rounded-lg hover:bg-pharmacy-700"
          >
            Apply Filter
          </button>
        </div>
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Sales Trend</h2>
          <Bar data={barChartData} options={{ responsive: true }} />
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Most Requested Medicines</h2>
          {popularMedicines.length > 0 ? (
            <Pie data={pieChartData} options={{ responsive: true }} />
          ) : (
            <p className="text-gray-500 text-center py-8">No data available</p>
          )}
        </div>
      </div>
      
      {/* Low Stock Alert */}
      {dashboardStats?.lowStockItems?.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-red-600 mb-4">⚠️ Low Stock Alert</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Medicine</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Current Stock</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Category</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {dashboardStats.lowStockItems.map((item) => (
                  <tr key={item._id}>
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3">
                      <span className="text-red-600 font-semibold">{item.stock}</span>
                    </td>
                    <td className="px-4 py-3">{item.category}</td>
                    <td className="px-4 py-3">
                      <button className="text-pharmacy-600 hover:text-pharmacy-700 text-sm">
                        Reorder
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Summary */}
      {salesData?.summary && (
        <div className="mt-8 bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-700 mb-2">Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-lg font-bold text-gray-800">${salesData.summary.totalRevenue}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-lg font-bold text-gray-800">{salesData.summary.totalOrders}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Average Order Value</p>
              <p className="text-lg font-bold text-gray-800">
                ${salesData.summary.totalOrders ? (salesData.summary.totalRevenue / salesData.summary.totalOrders).toFixed(2) : 0}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;