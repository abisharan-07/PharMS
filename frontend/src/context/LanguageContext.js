import React, { createContext, useState, useContext, useEffect } from 'react';

const translations = {
  english: {
    // Navigation
    'nav.home': 'Home',
    'nav.medicines': 'Medicines',
    'nav.myRequests': 'My Requests',
    'nav.login': 'Login',
    'nav.register': 'Register',
    'nav.logout': 'Logout',
    'nav.admin': 'Admin Panel',
    
    // Common
    'common.loading': 'Loading...',
    'common.submit': 'Submit',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    
    // Medicines
    'medicines.title': 'Available Medicines',
    'medicines.search': 'Search medicines...',
    'medicines.prescriptionRequired': 'Prescription Required',
    'medicines.noPrescription': 'No Prescription Needed',
    'medicines.stock': 'Stock',
    'medicines.price': 'Price',
    
    // Requests
    'requests.nic': 'NIC Number',
    'requests.uploadPrescription': 'Upload Prescription',
    'requests.status.pending': 'Pending',
    'requests.status.approved': 'Approved',
    'requests.status.rejected': 'Rejected',
    
    // Admin
    'admin.dashboard': 'Dashboard',
    'admin.requests': 'Requests',
    'admin.manageTablets': 'Manage Tablets',
    'admin.users': 'Users',
    'admin.payments': 'Payments',
    'admin.deliveries': 'Deliveries',
    'admin.reports': 'Reports'
  },
  sinhala: {
    'nav.home': 'මුල් පිටුව',
    'nav.medicines': 'ඖෂධ',
    'nav.myRequests': 'මගේ ඉල්ලීම්',
    'nav.login': 'පිවිසෙන්න',
    'nav.register': 'ලියාපදිංචි වන්න',
    'nav.logout': 'ඉවත් වන්න',
    'medicines.title': 'පවතින ඖෂධ',
    'medicines.search': 'ඖෂධ සොයන්න...',
    'requests.nic': 'ජාතික හැඳුනුම්පත් අංකය',
    'admin.dashboard': 'උපකරණ පුවරුව'
  },
  tamil: {
    'nav.home': 'முகப்பு',
    'nav.medicines': 'மருந்துகள்',
    'nav.myRequests': 'என் கோரிக்கைகள்',
    'nav.login': 'உள்நுழைய',
    'nav.register': 'பதிவு செய்க',
    'medicines.title': 'கிடைக்கும் மருந்துகள்',
    'medicines.search': 'மருந்துகளைத் தேடுக...',
    'requests.nic': 'தேசிய அடையாள அட்டை எண்',
    'admin.dashboard': 'டாஷ்போர்டு'
  }
};

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(
    localStorage.getItem('language') || 'english'
  );

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] || translations.english[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};