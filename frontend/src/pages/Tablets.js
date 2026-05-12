import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, Filter, DollarSign, Pill, Package } from 'lucide-react';

const Tablets = () => {
  const [tablets, setTablets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    prescriptionRequired: ''
  });
  const [categories, setCategories] = useState([]);

  const fetchTablets = React.useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filters.category) params.append('category', filters.category);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.prescriptionRequired) params.append('prescription', filters.prescriptionRequired);
      
      const response = await axios.get(`http://localhost:5000/api/tablets?${params}`);
      setTablets(response.data);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(response.data.map(t => t.category))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching tablets:', error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filters]);

  useEffect(() => {
    fetchTablets();
  }, [fetchTablets]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Available Medicines</h1>
        
        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search medicines by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent"
          />
        </div>
        
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center mb-3">
            <Filter className="w-5 h-5 text-gray-600 mr-2" />
            <h2 className="font-semibold text-gray-700">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select
              value={filters.category}
              onChange={(e) => setFilters({...filters, category: e.target.value})}
              className="border border-gray-300 rounded-lg p-2"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            
            <input
              type="number"
              placeholder="Min Price"
              value={filters.minPrice}
              onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
              className="border border-gray-300 rounded-lg p-2"
            />
            
            <input
              type="number"
              placeholder="Max Price"
              value={filters.maxPrice}
              onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
              className="border border-gray-300 rounded-lg p-2"
            />
            
            <select
              value={filters.prescriptionRequired}
              onChange={(e) => setFilters({...filters, prescriptionRequired: e.target.value})}
              className="border border-gray-300 rounded-lg p-2"
            >
              <option value="">All Medicines</option>
              <option value="true">Prescription Required</option>
              <option value="false">No Prescription Needed</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Tablets Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pharmacy-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tablets.map((tablet) => (
            <Link to={`/tablets/${tablet._id}`} key={tablet._id}>
              <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-xl font-semibold text-gray-800">{tablet.name}</h3>
                  {tablet.prescriptionRequired && (
                    <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full flex items-center">
                      <Pill className="w-3 h-3 mr-1" />
                      Rx Required
                    </span>
                  )}
                </div>
                <p className="text-gray-600 text-sm mb-2">{tablet.manufacturer}</p>
                <p className="text-gray-700 text-sm mb-4 line-clamp-2">{tablet.description}</p>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <DollarSign className="w-4 h-4 text-pharmacy-600" />
                    <span className="text-xl font-bold text-pharmacy-700">${tablet.price}</span>
                  </div>
                  <div className="flex items-center text-gray-500 text-sm">
                    <Package className="w-4 h-4 mr-1" />
                    Stock: {tablet.stock}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tablets;