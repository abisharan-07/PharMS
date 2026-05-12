import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Tablets from './pages/Tablets';
import TabletDetail from './pages/TabletDetail';
import MyRequests from './pages/MyRequests';
import AdminDashboard from './pages/AdminDashboard';
import Checkout from './pages/Checkout';
import OrderTracking from './pages/OrderTracking';

import Navbar from './components/Navbar';

function App() {

  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
              
              {/* Main App Routes (with Navbar) */}
              <Route
                path="/*"
                element={
                  <>
                    <Navbar />
                    <div className="pt-0"> {/* Padding top if needed, though Navbar is sticky */}
                      <Routes>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/tablets" element={<Tablets />} />
                        <Route path="/tablets/:id" element={<TabletDetail />} />
                        <Route path="/my-requests" element={<MyRequests />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/track-order/:id" element={<OrderTracking />} />
                        <Route path="*" element={<Navigate to="/" />} />
                      </Routes>
                    </div>
                  </>
                }
              />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
