import React, { useState, useEffect } from 'react';
import ReportsPage from './admin/ReportsPage';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Pill,
  Users,
  FileText,
  CheckCircle,
  XCircle,
  Eye,
  DollarSign,
  Truck,
  Clock,
  Plus,
  Save,
  Trash2,
  Edit,
  RefreshCw,
  LogOut
} from 'lucide-react';

const emptyTabletForm = {
  name: '',
  description: '',
  price: '',
  category: '',
  manufacturer: '',
  stock: '',
  prescriptionRequired: false,
  image: null,
  imagePreview: ''
};

const deliveryStatuses = [
  { value: 'confirmed', label: 'Order Confirmed' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' }
];

const AdminDashboard = () => {
  const { user, token, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [tablets, setTablets] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState({});
  const [deliveries, setDeliveries] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [tabletForm, setTabletForm] = useState(emptyTabletForm);
  const [editingTabletId, setEditingTabletId] = useState(null);
  const [savingTablet, setSavingTablet] = useState(false);

  const authHeaders = React.useMemo(
    () => ({ headers: { Authorization: `Bearer ${token}` } }),
    [token]
  );

  const fetchData = React.useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      const [requestsRes, tabletsRes, usersRes, paymentsRes, deliveriesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/requests', authHeaders),
        axios.get('http://localhost:5000/api/tablets'),
        axios.get('http://localhost:5000/api/users', authHeaders),
        axios.get('http://localhost:5000/api/payments/admin/all', authHeaders),
        axios.get('http://localhost:5000/api/delivery/admin/all', authHeaders)
      ]);

      setRequests(requestsRes.data);
      setTablets(tabletsRes.data);
      setUsers(usersRes.data);
      setPayments(paymentsRes.data.payments || []);
      setPaymentSummary(paymentsRes.data.summary || {});
      setDeliveries(deliveriesRes.data);
      setStats({
        totalRequests: requestsRes.data.length,
        pendingRequests: requestsRes.data.filter((r) => r.status === 'pending').length,
        approvedRequests: requestsRes.data.filter((r) => r.status === 'approved').length,
        rejectedRequests: requestsRes.data.filter((r) => r.status === 'rejected').length,
        totalTablets: tabletsRes.data.length,
        totalUsers: usersRes.data.length,
        paidOrders: (paymentsRes.data.summary || {}).successfulPayments || 0
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  }, [authHeaders, token]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/', { state: { openModal: 'login' }, replace: true });
      return;
    }
    if (user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchData();
  }, [authLoading, fetchData, navigate, user]);

  const handleUpdateRequestStatus = async (requestId, status, remarks = '') => {
    try {
      await axios.put(
        `http://localhost:5000/api/requests/${requestId}/status`,
        { status, adminRemarks: remarks },
        authHeaders
      );
      fetchData();
    } catch (error) {
      console.error('Error updating request:', error);
    }
  };

  const handleTabletSubmit = async (event) => {
    event.preventDefault();
    setSavingTablet(true);

    const payload = new FormData();
    payload.append('name', tabletForm.name);
    payload.append('description', tabletForm.description);
    payload.append('price', tabletForm.price);
    payload.append('category', tabletForm.category);
    payload.append('manufacturer', tabletForm.manufacturer);
    payload.append('stock', tabletForm.stock);
    payload.append('prescriptionRequired', tabletForm.prescriptionRequired);
    if (tabletForm.image) {
      payload.append('image', tabletForm.image);
    }

    const config = {
      headers: {
        ...authHeaders.headers,
        'Content-Type': 'multipart/form-data'
      }
    };

    try {
      if (editingTabletId) {
        await axios.put(`http://localhost:5000/api/tablets/${editingTabletId}`, payload, config);
      } else {
        await axios.post('http://localhost:5000/api/tablets', payload, config);
      }
      setTabletForm(emptyTabletForm);
      setEditingTabletId(null);
      fetchData();
    } catch (error) {
      console.error('Error saving tablet:', error);
    } finally {
      setSavingTablet(false);
    }
  };

  const startEditTablet = (tablet) => {
    setEditingTabletId(tablet._id);
    setTabletForm({
      name: tablet.name || '',
      description: tablet.description || '',
      price: tablet.price || '',
      category: tablet.category || '',
      manufacturer: tablet.manufacturer || '',
      stock: tablet.stock || '',
      prescriptionRequired: Boolean(tablet.prescriptionRequired),
      image: null,
      imagePreview: tablet.imageUrl || ''
    });
  };

  const handleTabletImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setTabletForm({
      ...tabletForm,
      image: file,
      imagePreview: URL.createObjectURL(file)
    });
  };

  const deleteTablet = async (tabletId) => {
    if (!window.confirm('Delete this tablet?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/tablets/${tabletId}`, authHeaders);
      fetchData();
    } catch (error) {
      console.error('Error deleting tablet:', error);
    }
  };

  const updateUserRole = async (userId, role) => {
    try {
      await axios.put(`http://localhost:5000/api/users/${userId}`, { role }, authHeaders);
      fetchData();
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/users/${userId}`, authHeaders);
      fetchData();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const updateDeliveryStatus = async (orderId, status) => {
    try {
      await axios.put(
        `http://localhost:5000/api/delivery/status/${orderId}`,
        { status, location: 'Admin updated' },
        authHeaders
      );
      fetchData();
    } catch (error) {
      console.error('Error updating delivery:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarItems = [
    { id: 'requests', label: 'Requests', icon: FileText },
    { id: 'tablets', label: 'Manage Tablets', icon: Pill },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'payments', label: 'Payments', icon: DollarSign },
    { id: 'deliveries', label: 'Deliveries', icon: Truck },
    { id: 'reports', label: 'Reports & Analytics', icon: LayoutDashboard }
  ];

  const StatusBadge = ({ status }) => (
    <span className={`px-2 py-1 text-xs rounded-full ${
      status === 'approved' || status === 'paid' || status === 'delivered' ? 'bg-green-100 text-green-800' :
      status === 'rejected' || status === 'failed' ? 'bg-red-100 text-red-800' :
      'bg-yellow-100 text-yellow-800'
    }`}>
      {String(status || 'pending').replaceAll('_', ' ')}
    </span>
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className="w-64 bg-white shadow-lg flex min-h-screen flex-col">
        <div>
          <div className="p-4 border-b">
            <h2 className="text-xl font-bold text-pharmacy-700">Admin Panel</h2>
            <p className="text-sm text-gray-500 mt-1">{user?.name}</p>
          </div>
          <nav className="p-4">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                  activeTab === item.id ? 'bg-pharmacy-600 text-white' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t p-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div className="flex-1 p-8 overflow-x-auto">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user?.name}</p>
          </div>
          <button onClick={fetchData} className="flex items-center px-4 py-2 bg-white rounded-lg shadow text-gray-700 hover:bg-gray-50">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard label="Total Requests" value={stats.totalRequests || 0} icon={FileText} />
          <StatCard label="Pending Requests" value={stats.pendingRequests || 0} icon={Clock} tone="text-yellow-600" />
          <StatCard label="Total Medicines" value={stats.totalTablets || 0} icon={Pill} />
          <StatCard label="Paid Orders" value={stats.paidOrders || 0} icon={DollarSign} tone="text-green-600" />
        </div>

        {authLoading || loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pharmacy-600"></div>
          </div>
        ) : (
          <>
            {activeTab === 'requests' && (
              <Panel title="Medicine Requests">
                <Table headers={['User', 'Medicine', 'NIC', 'Prescription', 'Status', 'Actions']}>
                  {requests.map((request) => (
                    <tr key={request._id}>
                      <Cell>
                        <div className="font-medium text-gray-900">{request.userId?.name}</div>
                        <div className="text-sm text-gray-500">{request.userId?.email}</div>
                      </Cell>
                      <Cell>{request.tabletId?.name}</Cell>
                      <Cell>{request.nic}</Cell>
                      <Cell>
                        {request.prescriptionFile ? (
                          <a href={request.prescriptionFile} target="_blank" rel="noopener noreferrer" className="text-pharmacy-600 hover:text-pharmacy-700 flex items-center">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </a>
                        ) : (
                          <span className="text-gray-400">No file</span>
                        )}
                      </Cell>
                      <Cell><StatusBadge status={request.status} /></Cell>
                      <Cell>
                        {request.status === 'pending' ? (
                          <div className="flex gap-2">
                            <button onClick={() => handleUpdateRequestStatus(request._id, 'approved')} className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 flex items-center">
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                const remarks = window.prompt('Enter rejection reason:');
                                if (remarks) handleUpdateRequestStatus(request._id, 'rejected', remarks);
                              }}
                              className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 flex items-center"
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">Reviewed</span>
                        )}
                      </Cell>
                    </tr>
                  ))}
                </Table>
              </Panel>
            )}

            {activeTab === 'tablets' && (
              <div className="space-y-6">
                <Panel title={editingTabletId ? 'Edit Tablet' : 'Add New Tablet'}>
                  <form onSubmit={handleTabletSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Name" value={tabletForm.name} onChange={(value) => setTabletForm({ ...tabletForm, name: value })} required />
                    <Input label="Category" value={tabletForm.category} onChange={(value) => setTabletForm({ ...tabletForm, category: value })} required />
                    <Input label="Manufacturer" value={tabletForm.manufacturer} onChange={(value) => setTabletForm({ ...tabletForm, manufacturer: value })} required />
                    <Input label="Price" type="number" value={tabletForm.price} onChange={(value) => setTabletForm({ ...tabletForm, price: value })} required />
                    <Input label="Stock" type="number" value={tabletForm.stock} onChange={(value) => setTabletForm({ ...tabletForm, stock: value })} required />
                    <label className="md:col-span-2 text-sm font-medium text-gray-700">
                      Medicine Image
                      <div className="mt-1 flex flex-col gap-3 rounded-lg border border-dashed border-gray-300 p-4">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleTabletImageChange}
                          className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-pharmacy-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-pharmacy-700"
                        />
                        {tabletForm.imagePreview && (
                          <img
                            src={tabletForm.imagePreview}
                            alt="Medicine preview"
                            className="h-28 w-28 rounded-lg object-cover border border-gray-200"
                          />
                        )}
                        <p className="text-xs text-gray-500">JPG, PNG, or WEBP. Maximum file size 5MB.</p>
                      </div>
                    </label>
                    <label className="md:col-span-2 text-sm font-medium text-gray-700">
                      Description
                      <textarea
                        value={tabletForm.description}
                        onChange={(event) => setTabletForm({ ...tabletForm, description: event.target.value })}
                        required
                        className="mt-1 w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent"
                      />
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        checked={tabletForm.prescriptionRequired}
                        onChange={(event) => setTabletForm({ ...tabletForm, prescriptionRequired: event.target.checked })}
                      />
                      Prescription required
                    </label>
                    <div className="md:col-span-2 flex gap-3">
                      <button disabled={savingTablet} className="bg-pharmacy-600 text-white px-4 py-2 rounded-lg hover:bg-pharmacy-700 flex items-center disabled:bg-gray-400">
                        {editingTabletId ? <Save className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                        {savingTablet ? 'Saving...' : editingTabletId ? 'Save Changes' : 'Add Tablet'}
                      </button>
                      {editingTabletId && (
                        <button
                          type="button"
                          onClick={() => { setEditingTabletId(null); setTabletForm(emptyTabletForm); }}
                          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </Panel>

                <Panel title="Manage Tablets">
                  <Table headers={['Name', 'Category', 'Price', 'Stock', 'Rx Required', 'Actions']}>
                    {tablets.map((tablet) => (
                      <tr key={tablet._id}>
                        <Cell className="font-medium">{tablet.name}</Cell>
                        <Cell>{tablet.category}</Cell>
                        <Cell>${tablet.price}</Cell>
                        <Cell>{tablet.stock}</Cell>
                        <Cell>{tablet.prescriptionRequired ? 'Yes' : 'No'}</Cell>
                        <Cell>
                          <div className="flex gap-3">
                            <button onClick={() => startEditTablet(tablet)} className="text-blue-600 hover:text-blue-800 flex items-center">
                              <Edit className="w-4 h-4 mr-1" />
                              Edit
                            </button>
                            <button onClick={() => deleteTablet(tablet._id)} className="text-red-600 hover:text-red-800 flex items-center">
                              <Trash2 className="w-4 h-4 mr-1" />
                              Delete
                            </button>
                          </div>
                        </Cell>
                      </tr>
                    ))}
                  </Table>
                </Panel>
              </div>
            )}

            {activeTab === 'users' && (
              <Panel title="Manage Users">
                <Table headers={['Name', 'Email', 'NIC', 'Role', 'Joined', 'Actions']}>
                  {users.map((account) => (
                    <tr key={account._id}>
                      <Cell className="font-medium">{account.name}</Cell>
                      <Cell>{account.email}</Cell>
                      <Cell>{account.nic}</Cell>
                      <Cell>
                        <select value={account.role} onChange={(event) => updateUserRole(account._id, event.target.value)} className="border border-gray-300 rounded-lg p-2">
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </Cell>
                      <Cell>{new Date(account.createdAt).toLocaleDateString()}</Cell>
                      <Cell>
                        <button onClick={() => deleteUser(account._id)} className="text-red-600 hover:text-red-800 flex items-center">
                          <Trash2 className="w-4 h-4 mr-1" />
                          Delete
                        </button>
                      </Cell>
                    </tr>
                  ))}
                </Table>
              </Panel>
            )}

            {activeTab === 'payments' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <MiniStat label="Revenue" value={`$${paymentSummary.totalRevenue || 0}`} />
                  <MiniStat label="Paid" value={paymentSummary.successfulPayments || 0} />
                  <MiniStat label="Pending" value={paymentSummary.pendingPayments || 0} />
                  <MiniStat label="Failed" value={paymentSummary.failedPayments || 0} />
                </div>
                <Panel title="Payments & Transactions">
                  <Table headers={['Order', 'User', 'Medicine', 'Amount', 'Payment', 'Delivery']}>
                    {payments.map((order) => (
                      <tr key={order._id}>
                        <Cell>#{order._id.slice(-8).toUpperCase()}</Cell>
                        <Cell>
                          <div className="font-medium">{order.userId?.name}</div>
                          <div className="text-sm text-gray-500">{order.userId?.email}</div>
                        </Cell>
                        <Cell>{order.requestId?.tabletId?.name}</Cell>
                        <Cell>${order.amount}</Cell>
                        <Cell><StatusBadge status={order.paymentStatus} /></Cell>
                        <Cell><StatusBadge status={order.deliveryStatus} /></Cell>
                      </tr>
                    ))}
                  </Table>
                </Panel>
              </div>
            )}

            {activeTab === 'deliveries' && (
              <Panel title="Delivery Management">
                <Table headers={['Order', 'User', 'Medicine', 'Payment', 'Delivery Status', 'Update']}>
                  {deliveries.map((order) => (
                    <tr key={order._id}>
                      <Cell>#{order._id.slice(-8).toUpperCase()}</Cell>
                      <Cell>
                        <div className="font-medium">{order.userId?.name}</div>
                        <div className="text-sm text-gray-500">{order.userId?.email}</div>
                      </Cell>
                      <Cell>{order.requestId?.tabletId?.name}</Cell>
                      <Cell><StatusBadge status={order.paymentStatus} /></Cell>
                      <Cell><StatusBadge status={order.deliveryStatus} /></Cell>
                      <Cell>
                        <select value={order.deliveryStatus} onChange={(event) => updateDeliveryStatus(order._id, event.target.value)} className="border border-gray-300 rounded-lg p-2">
                          {deliveryStatuses.map((status) => (
                            <option key={status.value} value={status.value}>{status.label}</option>
                          ))}
                        </select>
                      </Cell>
                    </tr>
                  ))}
                </Table>
              </Panel>
            )}

            {activeTab === 'reports' && <ReportsPage />}
          </>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon, tone = 'text-pharmacy-600' }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm">{label}</p>
        <p className={`text-2xl font-bold ${tone}`}>{value}</p>
      </div>
      <Icon className={`w-10 h-10 ${tone}`} />
    </div>
  </div>
);

const MiniStat = ({ label, value }) => (
  <div className="bg-white rounded-lg shadow p-4">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-xl font-bold text-gray-800">{value}</p>
  </div>
);

const Panel = ({ title, children }) => (
  <div className="bg-white rounded-lg shadow overflow-hidden">
    <div className="px-6 py-4 border-b">
      <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
    </div>
    <div className="p-6 overflow-x-auto">{children}</div>
  </div>
);

const Table = ({ headers, children }) => (
  <table className="w-full">
    <thead className="bg-gray-50">
      <tr>
        {headers.map((header) => (
          <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            {header}
          </th>
        ))}
      </tr>
    </thead>
    <tbody className="bg-white divide-y divide-gray-200">{children}</tbody>
  </table>
);

const Cell = ({ children, className = '' }) => (
  <td className={`px-6 py-4 text-sm text-gray-700 ${className}`}>{children}</td>
);

const Input = ({ label, value, onChange, type = 'text', required = false }) => (
  <label className="text-sm font-medium text-gray-700">
    {label}
    <input
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      required={required}
      min={type === 'number' ? '0' : undefined}
      step={type === 'number' ? '0.01' : undefined}
      className="mt-1 w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent"
    />
  </label>
);

export default AdminDashboard;
