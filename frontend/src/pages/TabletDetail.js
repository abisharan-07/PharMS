import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Pill, Building, Package, Upload } from 'lucide-react';

const TabletDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [tablet, setTablet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [nic, setNic] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const fetchTablet = React.useCallback(async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/tablets/${id}`);
      setTablet(response.data);
    } catch (error) {
      console.error('Error fetching tablet:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTablet();
  }, [fetchTablet]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('tabletId', tablet._id);
      formData.append('nic', nic);
      if (prescriptionFile) {
        formData.append('prescription', prescriptionFile);
      }

      await axios.post('http://localhost:5000/api/requests', formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setMessage({ type: 'success', text: 'Request submitted successfully! Admin will review your prescription.' });
      setTimeout(() => navigate('/my-requests'), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to submit request' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pharmacy-600"></div>
      </div>
    );
  }

  if (!tablet) {
    return <div className="text-center py-12 text-gray-600">Tablet not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl font-bold text-gray-800">{tablet.name}</h1>
            {tablet.prescriptionRequired && (
              <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full flex items-center">
                <Pill className="w-4 h-4 mr-1" />
                Prescription Required
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-700 mb-2">Description</h2>
                <p className="text-gray-600">{tablet.description}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center text-gray-600">
                  <Building className="w-5 h-5 mr-2 text-pharmacy-600" />
                  <span>Manufacturer: {tablet.manufacturer}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Package className="w-5 h-5 mr-2 text-pharmacy-600" />
                  <span>Category: {tablet.category}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Package className="w-5 h-5 mr-2 text-pharmacy-600" />
                  <span>Stock Available: {tablet.stock}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <div className="text-4xl font-bold text-pharmacy-700 mb-4">
                ${tablet.price}
              </div>
              <p className="text-gray-500 text-sm mb-4">Inclusive of all taxes</p>
            </div>
          </div>
          
          {/* Request Form */}
          {user ? (
            <form onSubmit={handleRequestSubmit} className="border-t pt-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Request this Medicine</h2>
              
              {message && (
                <div className={`mb-4 p-3 rounded-lg ${
                  message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {message.text}
                </div>
              )}
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    NIC Number *
                  </label>
                  <input
                    type="text"
                    value={nic}
                    onChange={(e) => setNic(e.target.value)}
                    required
                    placeholder="Enter your NIC number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent"
                  />
                </div>
                
                {tablet.prescriptionRequired && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Upload Doctor's Prescription *
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-pharmacy-500 transition-colors">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => setPrescriptionFile(e.target.files[0])}
                        required
                        className="hidden"
                        id="prescription"
                      />
                      <label htmlFor="prescription" className="cursor-pointer">
                        <span className="text-pharmacy-600 hover:text-pharmacy-700">
                          Click to upload
                        </span>
                        <p className="text-xs text-gray-500 mt-1">PDF or Image files only (Max 5MB)</p>
                      </label>
                    </div>
                    {prescriptionFile && (
                      <p className="mt-2 text-sm text-green-600">
                        Uploaded: {prescriptionFile.name}
                      </p>
                    )}
                  </div>
                )}
                
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-pharmacy-600 text-white py-3 rounded-lg font-semibold hover:bg-pharmacy-700 transition-colors disabled:bg-gray-400"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          ) : (
            <div className="border-t pt-6 text-center">
              <p className="text-gray-600 mb-4">Please login to request this medicine</p>
              <button
                onClick={() => navigate('/', { state: { openModal: 'login' } })}
                className="bg-pharmacy-600 text-white px-6 py-2 rounded-lg hover:bg-pharmacy-700 transition-colors shadow-md active:scale-95"
              >
                Login to Request
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TabletDetail;