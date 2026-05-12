import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Eye, CreditCard, RefreshCw } from 'lucide-react';

const MyRequests = () => {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = React.useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/requests/user', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const getStatusBadge = (status) => {
    const config = {
      pending: { class: 'bg-yellow-100 text-yellow-800', text: 'Pending Review' },
      approved: { class: 'bg-green-100 text-green-800', text: 'Approved' },
      rejected: { class: 'bg-red-100 text-red-800', text: 'Rejected' }
    };
    return config[status] || config.pending;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pharmacy-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">My Medicine Requests</h1>
        <button
          onClick={fetchRequests}
          className="flex items-center text-gray-600 hover:text-gray-800"
        >
          <RefreshCw className="w-4 h-4 mr-1" />
          Refresh
        </button>
      </div>
      
      {requests.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="text-6xl mb-4">📋</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">No Requests Yet</h2>
          <p className="text-gray-600 mb-6">You haven't requested any medicines yet.</p>
          <Link
            to="/tablets"
            className="bg-pharmacy-600 text-white px-6 py-2 rounded-lg hover:bg-pharmacy-700 inline-block"
          >
            Browse Medicines
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => {
            const statusConfig = getStatusBadge(request.status);
            return (
              <div key={request._id} className="bg-white rounded-lg shadow p-6">
                <div className="flex flex-wrap justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                      {request.tabletId?.name}
                    </h2>
                    <div className="text-sm text-gray-500 mb-2">
                      Requested on: {new Date(request.createdAt).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600 mb-4">
                      Manufacturer: {request.tabletId?.manufacturer}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <span className={`px-3 py-1 text-sm rounded-full ${statusConfig.class}`}>
                        {statusConfig.text}
                      </span>
                      {request.prescriptionFile && (
                        <a
                          href={request.prescriptionFile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-pharmacy-600 hover:text-pharmacy-700 text-sm flex items-center"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Prescription
                        </a>
                      )}
                    </div>
                    {request.adminRemarks && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm">
                        <span className="font-medium">Admin Remarks:</span>
                        <p className="text-gray-600 mt-1">{request.adminRemarks}</p>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-pharmacy-600 mb-3">
                      ${request.tabletId?.price}
                    </p>
                    {request.status === 'approved' && (
                      <Link
                        to={`/checkout?requestId=${request._id}`}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
                      >
                        <CreditCard className="w-4 h-4 mr-1" />
                        Pay Now
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRequests;