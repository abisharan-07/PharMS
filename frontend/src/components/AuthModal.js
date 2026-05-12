import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Mail, Lock, User, AlertCircle, X, ArrowRight } from 'lucide-react';

const AuthModal = ({ isOpen, onClose, initialView = 'login' }) => {
  const [view, setView] = useState(initialView);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setView(initialView);
      setError('');
    }
  }, [isOpen, initialView]);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register State
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    nic: ''
  });
  const [nicFront, setNicFront] = useState(null);
  const [nicBack, setNicBack] = useState(null);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(loginEmail, loginPassword);
    if (result.success) {
      onClose();
      const storedUser = JSON.parse(localStorage.getItem('user'));
      navigate(storedUser?.role === 'admin' ? '/admin' : '/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // NIC Validation (Sri Lanka)
    const oldNicRegex = /^[0-9]{9}[vVxX]$/;
    const newNicRegex = /^[0-9]{12}$/;
    if (!oldNicRegex.test(registerData.nic) && !newNicRegex.test(registerData.nic)) {
      setError('Invalid Sri Lankan NIC number. Format: 123456789V or 12 digits.');
      return;
    }

    // Password Validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(registerData.password)) {
      setError('Password must be at least 8 characters, include uppercase, lowercase, number, and special character.');
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!nicFront || !nicBack) {
      setError('Please upload both front and back images of your NIC.');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('name', registerData.name);
    formData.append('email', registerData.email);
    formData.append('password', registerData.password);
    formData.append('nic', registerData.nic);
    formData.append('nicFront', nicFront);
    formData.append('nicBack', nicBack);

    const result = await register(formData);
    if (result.success) {
      onClose();
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleRegisterChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] animate-fadeIn p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full relative overflow-hidden transform transition-all animate-slideUp">
        {/* Header with Background Pattern */}
        <div className="bg-pharmacy-600 p-6 text-white relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <LogIn className="w-24 h-24 transform rotate-12" />
          </div>
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-white hover:text-pharmacy-100 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-1">
              {view === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-pharmacy-100 text-sm">
              {view === 'login' 
                ? 'Sign in to access your pharmacy dashboard' 
                : 'Join PharMS for seamless medicine management'}
            </p>
          </div>
        </div>

        <div className="p-8">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded mb-6 flex items-start animate-shake">
              <AlertCircle className="h-5 w-5 text-red-400 mr-3 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {view === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent outline-none transition-all"
                  placeholder="Email Address"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent outline-none transition-all"
                  placeholder="Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-pharmacy-600 text-white py-3 rounded-xl font-bold hover:bg-pharmacy-700 transition-all transform active:scale-95 shadow-lg disabled:opacity-70 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
              <div className="text-center mt-6">
                <p className="text-gray-600 text-sm">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setView('register'); setError(''); }}
                    className="text-pharmacy-600 font-bold hover:underline"
                  >
                    Create one
                  </button>
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  name="name"
                  type="text"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent outline-none transition-all"
                  placeholder="Full Name"
                  value={registerData.name}
                  onChange={handleRegisterChange}
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  name="email"
                  type="email"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent outline-none transition-all"
                  placeholder="Email Address"
                  value={registerData.email}
                  onChange={handleRegisterChange}
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  name="password"
                  type="password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent outline-none transition-all"
                  placeholder="Password"
                  value={registerData.password}
                  onChange={handleRegisterChange}
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent outline-none transition-all"
                  placeholder="Confirm Password"
                  value={registerData.confirmPassword}
                  onChange={handleRegisterChange}
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <AlertCircle className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  name="nic"
                  type="text"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pharmacy-500 focus:border-transparent outline-none transition-all"
                  placeholder="NIC Number"
                  value={registerData.nic}
                  onChange={handleRegisterChange}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 ml-1">
                    NIC Front
                  </label>
                  <input
                    type="file"
                    required
                    accept="image/*"
                    onChange={(e) => setNicFront(e.target.files[0])}
                    className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-pharmacy-50 file:text-pharmacy-700 hover:file:bg-pharmacy-100"
                  />
                </div>
                <div className="relative">
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 ml-1">
                    NIC Back
                  </label>
                  <input
                    type="file"
                    required
                    accept="image/*"
                    onChange={(e) => setNicBack(e.target.files[0])}
                    className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-pharmacy-50 file:text-pharmacy-700 hover:file:bg-pharmacy-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-pharmacy-600 text-white py-3 rounded-xl font-bold hover:bg-pharmacy-700 transition-all transform active:scale-95 shadow-lg disabled:opacity-70 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Register</span>
                    <UserPlus className="w-5 h-5" />
                  </>
                )}
              </button>
              <div className="text-center mt-4">
                <p className="text-gray-600 text-sm">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setView('login'); setError(''); }}
                    className="text-pharmacy-600 font-bold hover:underline"
                  >
                    Sign in here
                  </button>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;

