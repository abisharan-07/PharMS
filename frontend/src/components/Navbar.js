import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSelector from './LanguageSelector';
import { Pill, User, LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-2">
            <Pill className="w-8 h-8 text-pharmacy-600" />
            <span className="text-xl font-bold text-gray-800">Pharmacy</span>
          </Link>
          
          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/tablets" className="text-gray-700 hover:text-pharmacy-600 transition-colors">
              {t('nav.medicines')}
            </Link>
            {user && (
              <Link to="/my-requests" className="text-gray-700 hover:text-pharmacy-600 transition-colors">
                {t('nav.myRequests')}
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-gray-700 hover:text-pharmacy-600 transition-colors flex items-center">
                <LayoutDashboard className="w-4 h-4 mr-1" />
                {t('nav.admin')}
              </Link>
            )}
          </div>
          
          {/* Right Section */}
          <div className="flex items-center space-x-4">
            <LanguageSelector />
            
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="hidden md:flex items-center space-x-2">
                  <User className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center text-red-600 hover:text-red-700"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="hidden md:inline ml-1">{t('nav.logout')}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate('/', { state: { openModal: 'login' } })}
                  className="text-gray-700 hover:text-pharmacy-600 transition-colors font-medium"
                >
                  {t('nav.login')}
                </button>
                <button
                  onClick={() => navigate('/', { state: { openModal: 'register' } })}
                  className="bg-pharmacy-600 text-white px-4 py-2 rounded-lg hover:bg-pharmacy-700 transition-colors shadow-sm active:scale-95"
                >
                  {t('nav.register')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;