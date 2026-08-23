import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X, User, LogOut, ChevronDown, UtensilsCrossed, Heart, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Restaurants', path: '/restaurants' },
    { label: 'Offers', path: '/offers' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/95 backdrop-blur-md shadow-card' : 'bg-white'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-primary/30 shadow-md group-hover:scale-105 transition-transform">
              <UtensilsCrossed size={18} className="text-white" />
            </div>
            <div className="leading-none">
              <p className="font-black text-secondary text-lg tracking-tight">Pet Pooja</p>
              <p className="text-[10px] text-primary font-medium -mt-0.5">Har Bite Mein Khushi!</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-medium text-sm transition-colors ${
                  location.pathname === link.path
                    ? 'text-primary'
                    : 'text-secondary-light hover:text-secondary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* Search Icon */}
            <button
              onClick={() => navigate('/search')}
              className="hidden md:flex w-9 h-9 items-center justify-center rounded-xl hover:bg-gray-100 text-secondary-light hover:text-secondary transition-all"
            >
              <Search size={18} />
            </button>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 text-secondary-light hover:text-secondary transition-all"
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full text-white text-[10px] font-bold flex items-center justify-center animate-scale-in">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 h-9 rounded-xl hover:bg-gray-100 transition-all"
                >
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <User size={14} className="text-primary" />
                  </div>
                  <span className="text-sm font-medium text-secondary hidden sm:block">
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} className={`text-secondary-light transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-12 w-52 bg-white rounded-2xl shadow-card-hover border border-gray-100 py-2 animate-scale-in">
                    <div className="px-4 py-2 border-b border-gray-100 mb-1">
                      <p className="font-semibold text-secondary text-sm">{user.name}</p>
                      <p className="text-xs text-secondary-light truncate">{user.email}</p>
                    </div>
                    <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-secondary hover:bg-gray-50 transition-colors">
                      <User size={15} className="text-secondary-light" /> My Profile
                    </Link>
                    <Link to="/orders" className="flex items-center gap-3 px-4 py-2.5 text-sm text-secondary hover:bg-gray-50 transition-colors">
                      <Package size={15} className="text-secondary-light" /> My Orders
                    </Link>
                    <Link to="/favorites" className="flex items-center gap-3 px-4 py-2.5 text-sm text-secondary hover:bg-gray-50 transition-colors">
                      <Heart size={15} className="text-secondary-light" /> Favorites
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-primary font-medium hover:bg-primary/5 transition-colors">
                        <UtensilsCrossed size={15} /> Admin Panel
                      </Link>
                    )}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-error hover:bg-red-50 transition-colors w-full">
                        <LogOut size={15} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login?type=admin"
                  className="hidden sm:block text-secondary-light hover:text-secondary font-medium text-sm px-3 py-2 rounded-xl hover:bg-gray-100 transition-all"
                >
                  Admin Login
                </Link>
                <Link to="/login" className="btn-primary !py-2 !px-4 text-sm">
                  Sign In
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-all"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 animate-slide-down">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center h-11 font-medium text-sm rounded-xl px-3 transition-colors ${
                location.pathname === link.path
                  ? 'text-primary bg-primary/5'
                  : 'text-secondary hover:bg-gray-50'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link to="/search" className="flex items-center gap-2 h-11 font-medium text-sm text-secondary hover:bg-gray-50 rounded-xl px-3 transition-colors">
            <Search size={16} /> Search
          </Link>
          {!user && (
            <Link to="/login?type=admin" className="flex items-center h-11 font-medium text-sm text-secondary hover:bg-gray-50 rounded-xl px-3 transition-colors">
              Admin Login
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
