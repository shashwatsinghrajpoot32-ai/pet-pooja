import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UtensilsCrossed, Eye, EyeOff, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Login = () => {
  const [searchParams] = useSearchParams();
  const [loginType, setLoginType] = useState(searchParams.get('type') === 'admin' ? 'admin' : 'user'); // 'user' | 'admin'
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      addToast('Please fill in all fields', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await login(form.email, form.password);

      // Admin tab was chosen but this account isn't an admin
      if (loginType === 'admin' && res.data.role !== 'ADMIN') {
        logout();
        addToast('This account does not have admin access', 'error');
        setLoading(false);
        return;
      }

      addToast(`Welcome back, ${res.data.name}! 👋`, 'success');

      if (loginType === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Invalid credentials', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left - Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 xl:px-16">
        <div className="max-w-md w-full mx-auto">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 mb-10 group w-fit">
            <div className="w-11 h-11 bg-primary rounded-2xl flex items-center justify-center shadow-primary group-hover:scale-105 transition-transform">
              <UtensilsCrossed size={22} className="text-white" />
            </div>
            <div>
              <p className="font-black text-secondary text-xl">Pet Pooja</p>
              <p className="text-primary text-xs font-medium">Har Bite Mein Khushi!</p>
            </div>
          </Link>

          {/* User / Admin Toggle */}
          <div className="flex bg-gray-100 rounded-2xl p-1.5 mb-8">
            <button
              type="button"
              onClick={() => setLoginType('user')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                loginType === 'user'
                  ? 'bg-white text-primary shadow-card'
                  : 'text-secondary-light hover:text-secondary'
              }`}
            >
              <UserIcon size={16} />
              User Login
            </button>
            <button
              type="button"
              onClick={() => setLoginType('admin')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                loginType === 'admin'
                  ? 'bg-white text-primary shadow-card'
                  : 'text-secondary-light hover:text-secondary'
              }`}
            >
              <ShieldCheck size={16} />
              Admin Login
            </button>
          </div>

          <h1 className="text-3xl font-black text-secondary mb-2">
            {loginType === 'admin' ? 'Admin sign in' : 'Welcome back!'}
          </h1>
          <p className="text-secondary-light mb-8">
            {loginType === 'admin'
              ? 'Sign in with your admin account to manage the store'
              : 'Sign in to continue your food journey'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Email address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="input-field pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-light hover:text-secondary transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center shadow-primary mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : loginType === 'admin' ? 'Sign In as Admin' : 'Sign In'}
            </button>
          </form>

          {loginType === 'user' ? (
            <p className="text-center text-secondary-light text-sm mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary font-semibold hover:underline">
                Sign up for free
              </Link>
            </p>
          ) : (
            <p className="text-center text-secondary-light text-xs mt-6">
              Admin access is granted separately and isn't available through sign up.
            </p>
          )}
        </div>
      </div>

      {/* Right - Illustration */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden">
        <div className="text-center p-12 animate-fade-in-up">
          <div className="text-[120px] mb-6">{loginType === 'admin' ? '🛠️' : '🍽️'}</div>
          <h2 className="text-3xl font-black text-secondary mb-3">
            {loginType === 'admin' ? 'Run the kitchen' : 'Har Bite Mein Khushi!'}
          </h2>
          <p className="text-secondary-light text-lg max-w-sm">
            {loginType === 'admin'
              ? 'Manage restaurants, food, categories, offers and orders — all in one place.'
              : 'Thousands of restaurants. One delightful experience.'}
          </p>
        </div>
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-primary/5 rounded-full" />
      </div>
    </div>
  );
};

export default Login;
