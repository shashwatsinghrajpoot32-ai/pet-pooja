import React, { useState } from 'react';
import { User, Mail, Phone, Camera, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Profile = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Profile updated successfully!', 'success');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24">
      <h1 className="section-title mb-8">My Profile</h1>

      <div className="card p-8">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
              {user?.profileImage && user.profileImage !== 'https://res.cloudinary.com/demo/image/upload/v1580210081/avatar.png' ? (
                <img src={user.profileImage} alt={user.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="text-4xl">👤</span>
              )}
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-md hover:bg-primary-600 transition-colors">
              <Camera size={14} className="text-white" />
            </button>
          </div>
          <p className="font-bold text-secondary text-lg mt-4">{user?.name}</p>
          <p className="text-secondary-light text-sm">{user?.email}</p>
          <span className={`mt-2 px-3 py-1 rounded-full text-xs font-bold ${
            user?.role === 'ADMIN' ? 'bg-primary/10 text-primary' : 'bg-green-50 text-green-700'
          }`}>
            {user?.role}
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-secondary mb-2">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-light" />
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="input-field pl-11"
                placeholder="Your full name"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-secondary mb-2">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-light" />
              <input
                value={form.email}
                type="email"
                className="input-field pl-11 bg-gray-50 cursor-not-allowed"
                disabled
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-secondary mb-2">Phone Number</label>
            <div className="relative">
              <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-light" />
              <input
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className="input-field pl-11"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full justify-center shadow-primary mt-2">
            <Save size={16} /> Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
