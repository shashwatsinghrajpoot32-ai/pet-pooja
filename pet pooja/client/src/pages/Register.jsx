import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UtensilsCrossed, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      addToast('Please fill in all required fields', 'warning');
      return;
    }
    if (form.password.length < 6) {
      addToast('Password must be at least 6 characters', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await register(form.name, form.email, form.password, form.phone);
      addToast(`Welcome to Pet Pooja, ${res.data.name}! 🎉`, 'success');
      navigate('/');
    } catch (error) {
      addToast(error.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left - Illustration */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden">
        <div className="text-center p-12 animate-fade-in-up">
          <div className="text-[120px] mb-6">🍕</div>
          <h2 className="text-3xl font-black text-secondary mb-3">Join Pet Pooja!</h2>
          <p className="text-secondary-light text-lg max-w-sm">
            Sign up and get exclusive offers on your first order.
          </p>
        </div>
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/10 rounded-full" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-primary/5 rounded-full" />
      </div>

      {/* Right - Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 xl:px-16">
        <div className="max-w-md w-full mx-auto">
          <Link to="/" className="flex items-center gap-3 mb-10 group w-fit">
            <div className="w-11 h-11 bg-primary rounded-2xl flex items-center justify-center shadow-primary group-hover:scale-105 transition-transform">
              <UtensilsCrossed size={22} className="text-white" />
            </div>
            <div>
              <p className="font-black text-secondary text-xl">Pet Pooja</p>
              <p className="text-primary text-xs font-medium">Har Bite Mein Khushi!</p>
            </div>
          </Link>

          <h1 className="text-3xl font-black text-secondary mb-2">Create account</h1>
          <p className="text-secondary-light mb-8">Join thousands of happy food lovers</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Full Name <span className="text-error">*</span></label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Email address <span className="text-error">*</span></label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Phone <span className="text-secondary-light font-normal">(optional)</span></label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Password <span className="text-error">*</span></label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  className="input-field pr-12"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-light hover:text-secondary">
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
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-secondary-light text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
