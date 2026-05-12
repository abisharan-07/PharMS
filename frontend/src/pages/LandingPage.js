import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Pill, 
  Search, 
  Shield, 
  Truck, 
  Clock, 
  CreditCard,
  Star,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Lock,
  ChevronRight,
  Heart,
  FileText
} from 'lucide-react';
import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';
import AuthModal from '../components/AuthModal';

const LandingPage = () => {
  const { user } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalView, setAuthModalView] = useState('login');

  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (location.state?.openModal) {
      setAuthModalView(location.state.openModal);
      setIsAuthModalOpen(true);
      // Clear state so it doesn't reopen on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const features = [
    {
      icon: <Shield className="w-8 h-8 text-pharmacy-600" />,
      title: language === 'english' ? '100% Genuine Medicines' : '100% අuthentic ඖෂධ',
      description: language === 'english' 
        ? 'All medicines are sourced directly from licensed manufacturers and distributors.'
        : 'සියලුම ඖෂධ සෘජුවම බලපත්‍රලාභී නිෂ්පාදකයින්ගෙන් සහ බෙදාහරින්නන්ගෙන් ලබා ගනී.'
    },
    {
      icon: <Truck className="w-8 h-8 text-pharmacy-600" />,
      title: language === 'english' ? 'Fast Delivery' : 'වේගවත් බෙදාහැරීම',
      description: language === 'english'
        ? 'Free delivery on orders over $50. Track your order in real-time.'
        : 'රු. 10000 ට වැඩි ඇණවුම් සඳහා නොමිලේ බෙදාහැරීම. ඔබගේ ඇණවුම තත්‍ය කාලීනව ලුහුබන්ධ කරන්න.'
    },
    {
      icon: <Clock className="w-8 h-8 text-pharmacy-600" />,
      title: language === 'english' ? '24/7 Support' : 'පැය 24 පුරාම සහාය',
      description: language === 'english'
        ? 'Our customer support team is available around the clock to assist you.'
        : 'අපගේ පාරිභෝගික සහාය කණ්ඩායම ඔබට සහාය වීමට පැය 24 පුරාම ලබා ගත හැකිය.'
    },
    {
      icon: <CreditCard className="w-8 h-8 text-pharmacy-600" />,
      title: language === 'english' ? 'Secure Payments' : 'ආරක්ෂිත ගෙවීම්',
      description: language === 'english'
        ? 'Multiple payment options with SSL encryption for your security.'
        : 'ඔබගේ ආරක්ෂාව සඳහා SSL සංකේතනය සහිත බහු ගෙවීම් විකල්ප.'
    }
  ];

  const howItWorks = [
    {
      step: '01',
      icon: <Search className="w-10 h-10" />,
      title: language === 'english' ? 'Browse Medicines' : 'ඖෂධ සොයන්න',
      description: language === 'english'
        ? 'Search, filter, and find the medicines you need.'
        : 'ඔබට අවශ්‍ය ඖෂධ සොයා ගන්න.'
    },
    {
      step: '02',
      icon: <FileText className="w-10 h-10" />,
      title: language === 'english' ? 'Upload Prescription' : 'බෙහෙත් වට්ටෝරුව උඩුගත කරන්න',
      description: language === 'english'
        ? 'For prescription medicines, upload your doctor\'s prescription.'
        : 'බෙහෙත් වට්ටෝරු අවශ්‍ය ඖෂධ සඳහා, ඔබේ වෛද්‍යවරයාගේ බෙහෙත් වට්ටෝරුව උඩුගත කරන්න.'
    },
    {
      step: '03',
      icon: <Shield className="w-10 h-10" />,
      title: language === 'english' ? 'Admin Verification' : 'පරිපාලක සත්‍යාපනය',
      description: language === 'english'
        ? 'Our team verifies your prescription quickly.'
        : 'අපගේ කණ්ඩායම ඔබේ බෙහෙත් වට්ටෝරුව ඉක්මනින් සත්‍යාපනය කරයි.'
    },
    {
      step: '04',
      icon: <Truck className="w-10 h-10" />,
      title: language === 'english' ? 'Fast Delivery' : 'වේගවත් බෙදාහැරීම',
      description: language === 'english'
        ? 'Get your medicines delivered to your doorstep.'
        : 'ඔබේ ඖෂධ ඔබේ නිවසට ලබා ගන්න.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Regular Customer',
      rating: 5,
      text: 'Excellent service! The prescription verification was quick and delivery was on time.',
      image: 'https://randomuser.me/api/portraits/women/1.jpg'
    },
    {
      name: 'Michael Chen',
      role: 'First Time User',
      rating: 5,
      text: 'Very impressed with the process. Genuine medicines and great customer support.',
      image: 'https://randomuser.me/api/portraits/men/2.jpg'
    },
    {
      name: 'Priya Sharma',
      role: 'Monthly Customer',
      rating: 5,
      text: 'I love the recommendation system. It suggests exactly what I need based on my history.',
      image: 'https://randomuser.me/api/portraits/women/3.jpg'
    }
  ];

  const stats = [
    { number: '50,000+', label: language === 'english' ? 'Happy Customers' : 'සතුටු පාරිභෝගිකයින්' },
    { number: '10,000+', label: language === 'english' ? 'Medicines Delivered' : 'ඖෂධ බෙදාහරින ලදී' },
    { number: '500+', label: language === 'english' ? 'Medicine Types' : 'ඖෂධ වර්ග' },
    { number: '98%', label: language === 'english' ? 'Satisfaction Rate' : 'තෘප්තිමත් අනුපාතය' }
  ];

  const categories = [
    { name: 'Pain Relief', icon: '💊', count: 45, color: 'bg-red-100' },
    { name: 'Antibiotics', icon: '💉', count: 32, color: 'bg-blue-100' },
    { name: 'Vitamins', icon: '🍊', count: 28, color: 'bg-green-100' },
    { name: 'Blood Pressure', icon: '❤️', count: 24, color: 'bg-purple-100' },
    { name: 'Diabetes', icon: '🩸', count: 19, color: 'bg-yellow-100' },
    { name: 'First Aid', icon: '🩹', count: 15, color: 'bg-orange-100' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-md py-3' : 'bg-transparent py-5'
      }`}>
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <Pill className="w-8 h-8 text-pharmacy-600" />
            <span className="text-xl font-bold text-gray-800">MediCare Pharmacy</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-gray-700 hover:text-pharmacy-600 transition">Features</a>
            <a href="#how-it-works" className="text-gray-700 hover:text-pharmacy-600 transition">How It Works</a>
            <a href="#categories" className="text-gray-700 hover:text-pharmacy-600 transition">Categories</a>
            <a href="#testimonials" className="text-gray-700 hover:text-pharmacy-600 transition">Reviews</a>
          </div>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <button
                onClick={() => navigate(user?.role === 'admin' ? '/admin' : '/dashboard')}
                className="bg-pharmacy-600 text-white px-5 py-2 rounded-full hover:bg-pharmacy-700 transition flex items-center"
              >
                Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            ) : (
              <>
                <button 
                  onClick={() => { setAuthModalView('login'); setIsAuthModalOpen(true); }}
                  className="text-gray-700 hover:text-pharmacy-600 transition font-medium"
                >
                  Login
                </button>
                <button
                  onClick={() => { setAuthModalView('register'); setIsAuthModalOpen(true); }}
                  className="bg-pharmacy-600 text-white px-5 py-2 rounded-full hover:bg-pharmacy-700 transition shadow-md hover:shadow-lg active:scale-95"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen flex items-center pt-20">
        <div className="absolute inset-0 bg-gradient-to-r from-pharmacy-50 to-white z-0"></div>
        <div className="absolute right-0 top-20 w-1/2 h-full opacity-10">
          <Pill className="w-full h-full text-pharmacy-600" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center bg-green-100 text-green-700 px-4 py-2 rounded-full mb-6">
                <Heart className="w-4 h-4 mr-2 fill-current" />
                <span className="text-sm font-medium">Trusted by 50,000+ Customers</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Your Health,
                <span className="text-pharmacy-600"> Our Priority</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Order genuine medicines online with prescription verification. 
                Fast delivery, secure payments, and 24/7 customer support.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => { setAuthModalView('register'); setIsAuthModalOpen(true); }}
                  className="bg-pharmacy-600 text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-pharmacy-700 transition transform hover:scale-105 shadow-lg"
                >
                  Get Started
                  <ArrowRight className="inline w-5 h-5 ml-2" />
                </button>
                <button
                  onClick={() => navigate('/tablets')}
                  className="border-2 border-gray-300 text-gray-700 px-8 py-3 rounded-full text-lg font-semibold hover:border-pharmacy-600 hover:text-pharmacy-600 transition"
                >
                  Browse Medicines
                </button>
              </div>
              
              {/* Trust badges */}
              <div className="flex items-center gap-6 mt-8 pt-4 border-t border-gray-200">
                <div className="flex items-center">
                  <Shield className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-sm text-gray-600">FDA Approved</span>
                </div>
                <div className="flex items-center">
                  <Lock className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-sm text-gray-600">SSL Secure</span>
                </div>
                <div className="flex items-center">
                  <Truck className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-sm text-gray-600">Free Shipping*</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-pharmacy-400 to-pharmacy-600 rounded-2xl p-8 shadow-2xl">
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-800">Search Medicines</h3>
                    <Search className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search by name or condition..."
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-pharmacy-500"
                  />
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-100">
                      <span className="text-2xl">💊</span>
                      <p className="text-sm mt-1">Pain Relief</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-100">
                      <span className="text-2xl">🩺</span>
                      <p className="text-sm mt-1">Antibiotics</p>
                    </div>
                  </div>
                  <button className="w-full bg-pharmacy-600 text-white py-3 rounded-lg font-semibold hover:bg-pharmacy-700">
                    Find Medicines
                  </button>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-yellow-400 rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-green-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-pharmacy-600 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose MediCare Pharmacy?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We provide a seamless and secure way to get your medicines delivered to your doorstep.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-shadow">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Get your medicines in 4 simple steps
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorks.map((step, index) => (
              <div key={index} className="relative text-center">
                <div className="bg-pharmacy-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 relative">
                  <div className="text-pharmacy-600">{step.icon}</div>
                  <div className="absolute -top-2 -right-2 bg-pharmacy-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
                {index < howItWorks.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-full w-full">
                    <ChevronRight className="w-6 h-6 text-gray-300 mx-auto" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Browse by Category
            </h2>
            <p className="text-xl text-gray-600">
              Find exactly what you need from our wide range of categories
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <button
                key={index}
                onClick={() => navigate('/tablets')}
                className={`${category.color} rounded-xl p-4 text-center hover:shadow-md transition transform hover:scale-105`}
              >
                <div className="text-3xl mb-2">{category.icon}</div>
                <p className="font-semibold text-gray-800 text-sm">{category.name}</p>
                <p className="text-xs text-gray-500 mt-1">{category.count} items</p>
              </button>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <button
              onClick={() => navigate('/tablets')}
              className="text-pharmacy-600 font-semibold hover:text-pharmacy-700 inline-flex items-center"
            >
              View All Categories
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our Customers Say
            </h2>
            <p className="text-xl text-gray-600">
              Trusted by thousands of satisfied customers
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 rounded-xl p-6 shadow-md">
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover mr-4"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-800">{testimonial.name}</h4>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 leading-relaxed">"{testimonial.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-pharmacy-600 to-pharmacy-700">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Get Your Medicines?
          </h2>
          <p className="text-xl text-pharmacy-100 mb-8">
            Join thousands of satisfied customers who trust us for their healthcare needs.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => { setAuthModalView('register'); setIsAuthModalOpen(true); }}
              className="bg-white text-pharmacy-600 px-8 py-3 rounded-full text-lg font-semibold hover:bg-gray-100 transition transform hover:scale-105"
            >
              Sign Up Now
            </button>
            <button
              onClick={() => navigate('/tablets')}
              className="border-2 border-white text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-white hover:text-pharmacy-600 transition"
            >
              Browse Medicines
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Pill className="w-8 h-8 text-pharmacy-500" />
                <span className="text-xl font-bold text-white">MediCare Pharmacy</span>
              </div>
              <p className="text-sm leading-relaxed">
                Your trusted online pharmacy for genuine medicines with prescription verification.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#home" className="hover:text-pharmacy-500 transition">Home</a></li>
                <li><a href="#features" className="hover:text-pharmacy-500 transition">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-pharmacy-500 transition">How It Works</a></li>
                <li><a href="#categories" className="hover:text-pharmacy-500 transition">Categories</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Contact Us</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <Phone className="w-4 h-4 mr-2" />
                  +1 (555) 123-4567
                </li>
                <li className="flex items-center">
                  <Mail className="w-4 h-4 mr-2" />
                  support@medicare.com
                </li>
                <li className="flex items-center">
                  <MapPin className="w-4 h-4 mr-2" />
                  123 Health St, Medical City
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Follow Us</h4>
              <div className="flex space-x-4">
                <a href="#!" className="hover:text-pharmacy-500 transition">
                  <FaFacebook className="w-5 h-5" />
                </a>
                <a href="#!" className="hover:text-pharmacy-500 transition">
                  <FaTwitter className="w-5 h-5" />
                </a>
                <a href="#!" className="hover:text-pharmacy-500 transition">
                  <FaInstagram className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2024 MediCare Pharmacy. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        initialView={authModalView}
      />
    </div>
  );
};

export default LandingPage;
