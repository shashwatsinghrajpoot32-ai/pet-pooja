import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Store, UtensilsCrossed, Tag, Image, ShoppingBag, Users, Plus, Edit2, Trash2, Eye, ToggleLeft, ToggleRight, LogOut, Check, X, ChevronDown } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ORDER_STATUSES = ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ restaurants: 0, foods: 0, orders: 0, users: 0 });
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [offers, setOffers] = useState([]);
  const [banners, setBanners] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [form, setForm] = useState({});
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [rRes, fRes, oRes, bRes, ordRes] = await Promise.all([
        api.get('/restaurants'), api.get('/foods'), api.get('/offers'), api.get('/banners'), api.get('/orders'),
      ]);
      setRestaurants(rRes.data.data || []);
      setFoods(fRes.data.data || []);
      setOffers(oRes.data.data || []);
      setBanners(bRes.data.data || []);
      setOrders(ordRes.data.data || []);
      setStats({
        restaurants: rRes.data.count || 0,
        foods: fRes.data.count || 0,
        orders: ordRes.data.count || 0,
        users: 0,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const openModal = (type, item = {}) => {
    setModalType(type);
    setForm(item);
    setImageFile(null);
    setShowModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'file') {
      setImageFile(files[0]);
    } else if (type === 'checkbox') {
      setForm(f => ({ ...f, [name]: checked }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const handleSave = async () => {
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== '_id' && k !== '__v' && v !== undefined && v !== null) data.append(k, v);
      });
      if (imageFile) data.append('image', imageFile);

      let endpoint = '';
      let method = form._id ? 'put' : 'post';
      if (modalType === 'restaurant') endpoint = `/restaurants${form._id ? `/${form._id}` : ''}`;
      if (modalType === 'food') endpoint = `/foods${form._id ? `/${form._id}` : ''}`;
      if (modalType === 'offer') endpoint = `/offers${form._id ? `/${form._id}` : ''}`;
      if (modalType === 'banner') endpoint = `/banners${form._id ? `/${form._id}` : ''}`;

      await api[method](endpoint, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      addToast(`${modalType} ${form._id ? 'updated' : 'created'} successfully!`, 'success');
      setShowModal(false);
      fetchAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Save failed', 'error');
    }
  };

  const handleDelete = async (type, id) => {
    if (!confirm('Are you sure?')) return;
    try {
      const endpoints = { restaurant: 'restaurants', food: 'foods', offer: 'offers', banner: 'banners' };
      await api.delete(`/${endpoints[type]}/${id}`);
      addToast(`Deleted successfully`, 'success');
      fetchAll();
    } catch (e) {
      addToast('Delete failed', 'error');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      addToast('Order status updated!', 'success');
      fetchAll();
    } catch (e) {
      addToast('Failed to update', 'error');
    }
  };

  const navItems = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'restaurants', label: 'Restaurants', icon: Store },
    { key: 'foods', label: 'Food', icon: UtensilsCrossed },
    { key: 'offers', label: 'Offers', icon: Tag },
    { key: 'banners', label: 'Banners', icon: Image },
    { key: 'orders', label: 'Orders', icon: ShoppingBag },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 bg-secondary flex-shrink-0 flex flex-col min-h-screen sticky top-0">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <UtensilsCrossed size={20} className="text-white" />
            </div>
            <div>
              <p className="font-black text-white text-base">Pet Pooja</p>
              <p className="text-primary text-xs">Admin Panel</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.key
                  ? 'bg-primary text-white shadow-primary/30 shadow-md'
                  : 'text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
              <span className="text-primary text-sm font-bold">{user?.name?.[0]}</span>
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-gray-400 text-xs">Admin</p>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/'); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all text-sm">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="animate-fade-in-up">
            <h1 className="text-2xl font-black text-secondary mb-2">Dashboard Overview</h1>
            <p className="text-secondary-light mb-8">Welcome back, {user?.name}!</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
              {[
                { label: 'Restaurants', value: restaurants.length, color: 'bg-blue-50 text-blue-600', icon: Store },
                { label: 'Food Items', value: foods.length, color: 'bg-green-50 text-green-600', icon: UtensilsCrossed },
                { label: 'Orders', value: orders.length, color: 'bg-orange-50 text-primary', icon: ShoppingBag },
                { label: 'Active Offers', value: offers.filter(o => o.active).length, color: 'bg-purple-50 text-purple-600', icon: Tag },
              ].map(stat => (
                <div key={stat.label} className="card p-5">
                  <div className={`w-11 h-11 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                    <stat.icon size={22} />
                  </div>
                  <p className="text-3xl font-black text-secondary">{stat.value}</p>
                  <p className="text-secondary-light text-sm mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Recent Orders */}
            <div className="card p-6">
              <h2 className="font-bold text-secondary text-lg mb-5">Recent Orders</h2>
              {orders.slice(0, 5).map(order => (
                <div key={order._id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-semibold text-secondary text-sm">#{order._id?.slice(-6).toUpperCase()}</p>
                    <p className="text-secondary-light text-xs">{order.items?.length} item(s) • ₹{order.totalAmount}</p>
                  </div>
                  <select
                    value={order.orderStatus}
                    onChange={e => updateOrderStatus(order._id, e.target.value)}
                    className="text-xs font-semibold border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Restaurants Tab */}
        {activeTab === 'restaurants' && (
          <div className="animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-black text-secondary">Restaurants</h1>
              <button onClick={() => openModal('restaurant')} className="btn-primary">
                <Plus size={16} /> Add Restaurant
              </button>
            </div>
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Name', 'Cuisine', 'Rating', 'Delivery', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-bold text-secondary-light uppercase tracking-wider px-5 py-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {restaurants.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-10 text-secondary-light">No restaurants yet</td></tr>
                  ) : restaurants.map(r => (
                    <tr key={r._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                            {r.image ? <img src={r.image} alt="" className="w-full h-full object-cover" /> : <span className="flex items-center justify-center h-full text-xl">🍽️</span>}
                          </div>
                          <span className="font-semibold text-secondary text-sm">{r.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-secondary-light text-sm">{r.cuisine?.join(', ')}</td>
                      <td className="px-5 py-4 text-secondary text-sm font-semibold">⭐ {r.rating?.toFixed(1)}</td>
                      <td className="px-5 py-4 text-secondary-light text-sm">{r.deliveryTime} mins</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${r.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-error'}`}>
                          {r.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openModal('restaurant', r)} className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-100 transition-colors">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDelete('restaurant', r._id)} className="w-8 h-8 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Foods Tab */}
        {activeTab === 'foods' && (
          <div className="animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-black text-secondary">Food Items</h1>
              <button onClick={() => openModal('food')} className="btn-primary"><Plus size={16} /> Add Food</button>
            </div>
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Item', 'Price', 'Discount', 'Veg', 'Available', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-bold text-secondary-light uppercase tracking-wider px-5 py-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {foods.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-10 text-secondary-light">No food items yet</td></tr>
                  ) : foods.map(f => (
                    <tr key={f._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                            {f.image ? <img src={f.image} alt="" className="w-full h-full object-cover" /> : <span className="flex items-center justify-center h-full text-xl">🍕</span>}
                          </div>
                          <span className="font-semibold text-secondary text-sm">{f.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-secondary font-semibold text-sm">₹{f.price}</td>
                      <td className="px-5 py-4 text-green-600 text-sm">{f.discountPrice ? `₹${f.discountPrice}` : '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${f.isVeg ? 'bg-green-50 text-green-700' : 'bg-red-50 text-error'}`}>
                          {f.isVeg ? 'Veg' : 'Non-Veg'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${f.isAvailable ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-secondary-light'}`}>
                          {f.isAvailable ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openModal('food', f)} className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-100">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDelete('food', f._id)} className="w-8 h-8 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Offers Tab */}
        {activeTab === 'offers' && (
          <div className="animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-black text-secondary">Offers</h1>
              <button onClick={() => openModal('offer')} className="btn-primary"><Plus size={16} /> New Offer</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {offers.length === 0 ? (
                <p className="text-secondary-light col-span-3 text-center py-12">No offers yet. Create one!</p>
              ) : offers.map(offer => (
                <div key={offer._id} className="card p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold text-secondary">{offer.title}</p>
                      <p className="text-xs text-secondary-light mt-1">{offer.description}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold flex-shrink-0 ml-3 ${offer.active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-secondary-light'}`}>
                      {offer.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-primary font-black text-2xl">
                    {offer.discountType === 'PERCENTAGE' ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} OFF`}
                  </p>
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => openModal('offer', offer)} className="btn-secondary !py-2 !px-3 text-xs flex-1 justify-center">
                      <Edit2 size={13} /> Edit
                    </button>
                    <button onClick={() => handleDelete('offer', offer._id)} className="w-9 h-9 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100 flex-shrink-0">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Banners Tab */}
        {activeTab === 'banners' && (
          <div className="animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-black text-secondary">Hero Banners</h1>
              <button onClick={() => openModal('banner')} className="btn-primary"><Plus size={16} /> Add Banner</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {banners.length === 0 ? (
                <p className="text-secondary-light col-span-2 text-center py-12">No banners yet. Add your hero images!</p>
              ) : banners.map(banner => (
                <div key={banner._id} className="card overflow-hidden">
                  <div className="relative h-44">
                    <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4">
                      <p className="text-white font-bold">{banner.title}</p>
                      <p className="text-white/70 text-sm">{banner.subtitle}</p>
                    </div>
                    <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold ${banner.active ? 'bg-green-500 text-white' : 'bg-gray-800 text-white'}`}>
                      {banner.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="p-4 flex gap-2">
                    <button onClick={() => openModal('banner', banner)} className="btn-secondary !py-2 !px-3 text-xs flex-1 justify-center">
                      <Edit2 size={13} /> Edit
                    </button>
                    <button onClick={() => handleDelete('banner', banner._id)} className="w-9 h-9 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="animate-fade-in-up">
            <h1 className="text-2xl font-black text-secondary mb-6">Orders Management</h1>
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Order ID', 'Items', 'Total', 'Customer', 'Date', 'Status'].map(h => (
                      <th key={h} className="text-left text-xs font-bold text-secondary-light uppercase tracking-wider px-5 py-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-10 text-secondary-light">No orders yet</td></tr>
                  ) : orders.map(o => (
                    <tr key={o._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs text-secondary font-semibold">#{o._id?.slice(-6).toUpperCase()}</td>
                      <td className="px-5 py-4 text-secondary-light text-sm">{o.items?.length} item(s)</td>
                      <td className="px-5 py-4 font-bold text-secondary">₹{o.totalAmount}</td>
                      <td className="px-5 py-4 text-secondary-light text-sm">{o.userId?.name || '—'}</td>
                      <td className="px-5 py-4 text-secondary-light text-xs">{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-4">
                        <select
                          value={o.orderStatus}
                          onChange={e => updateOrderStatus(o._id, e.target.value)}
                          className="text-xs font-semibold border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40"
                        >
                          {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg z-10 max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-black text-secondary text-lg capitalize">{form._id ? 'Edit' : 'Add'} {modalType}</h3>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200">
                <X size={16} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Restaurant fields */}
              {modalType === 'restaurant' && (
                <>
                  <input name="name" value={form.name || ''} onChange={handleFormChange} placeholder="Restaurant Name *" className="input-field" required />
                  <input name="description" value={form.description || ''} onChange={handleFormChange} placeholder="Description *" className="input-field" required />
                  <input name="cuisine" value={form.cuisine || ''} onChange={handleFormChange} placeholder="Cuisines (comma separated) *" className="input-field" />
                  <div className="grid grid-cols-2 gap-4">
                    <input name="deliveryTime" type="number" value={form.deliveryTime || ''} onChange={handleFormChange} placeholder="Delivery Time (mins)" className="input-field" />
                    <input name="priceForTwo" type="number" value={form.priceForTwo || ''} onChange={handleFormChange} placeholder="Price for Two (₹)" className="input-field" />
                  </div>
                  <label className="block text-sm font-semibold text-secondary mb-1">Restaurant Image</label>
                  <input type="file" name="image" accept="image/*" onChange={handleFormChange} className="input-field" />
                </>
              )}
              {/* Food fields */}
              {modalType === 'food' && (
                <>
                  <input name="name" value={form.name || ''} onChange={handleFormChange} placeholder="Food Name *" className="input-field" required />
                  <textarea name="description" value={form.description || ''} onChange={handleFormChange} placeholder="Description *" className="input-field" rows={3} />
                  <input name="restaurantId" value={form.restaurantId || ''} onChange={handleFormChange} placeholder="Restaurant ID *" className="input-field" />
                  <div className="grid grid-cols-2 gap-4">
                    <input name="price" type="number" value={form.price || ''} onChange={handleFormChange} placeholder="Price (₹) *" className="input-field" />
                    <input name="discountPrice" type="number" value={form.discountPrice || ''} onChange={handleFormChange} placeholder="Discount Price" className="input-field" />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">
                      <input type="checkbox" name="isVeg" checked={form.isVeg ?? true} onChange={handleFormChange} className="w-4 h-4 accent-primary" />
                      Vegetarian
                    </label>
                    <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">
                      <input type="checkbox" name="isAvailable" checked={form.isAvailable ?? true} onChange={handleFormChange} className="w-4 h-4 accent-primary" />
                      Available
                    </label>
                  </div>
                  <label className="block text-sm font-semibold text-secondary mb-1">Food Image</label>
                  <input type="file" name="image" accept="image/*" onChange={handleFormChange} className="input-field" />
                </>
              )}
              {/* Offer fields */}
              {modalType === 'offer' && (
                <>
                  <input name="title" value={form.title || ''} onChange={handleFormChange} placeholder="Offer Title *" className="input-field" required />
                  <textarea name="description" value={form.description || ''} onChange={handleFormChange} placeholder="Description *" className="input-field" rows={2} />
                  <div className="grid grid-cols-2 gap-4">
                    <select name="discountType" value={form.discountType || 'PERCENTAGE'} onChange={handleFormChange} className="input-field">
                      <option value="PERCENTAGE">Percentage</option>
                      <option value="FLAT">Flat</option>
                    </select>
                    <input name="discountValue" type="number" value={form.discountValue || ''} onChange={handleFormChange} placeholder="Discount Value *" className="input-field" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input name="originalPrice" type="number" value={form.originalPrice || ''} onChange={handleFormChange} placeholder="Original Price" className="input-field" />
                    <input name="discountedPrice" type="number" value={form.discountedPrice || ''} onChange={handleFormChange} placeholder="Discounted Price" className="input-field" />
                  </div>
                  <input name="expiryDate" type="date" value={form.expiryDate?.slice(0, 10) || ''} onChange={handleFormChange} className="input-field" />
                  <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">
                    <input type="checkbox" name="active" checked={form.active ?? true} onChange={handleFormChange} className="w-4 h-4 accent-primary" />
                    Active
                  </label>
                  <label className="block text-sm font-semibold text-secondary">Offer Image</label>
                  <input type="file" name="image" accept="image/*" onChange={handleFormChange} className="input-field" />
                </>
              )}
              {/* Banner fields */}
              {modalType === 'banner' && (
                <>
                  <input name="title" value={form.title || ''} onChange={handleFormChange} placeholder="Banner Title *" className="input-field" required />
                  <input name="subtitle" value={form.subtitle || ''} onChange={handleFormChange} placeholder="Subtitle" className="input-field" />
                  <input name="offerText" value={form.offerText || ''} onChange={handleFormChange} placeholder="Offer Text (e.g. 50% OFF)" className="input-field" />
                  <input name="buttonText" value={form.buttonText || ''} onChange={handleFormChange} placeholder="Button Text" className="input-field" />
                  <input name="priority" type="number" value={form.priority || 0} onChange={handleFormChange} placeholder="Priority (higher = shown first)" className="input-field" />
                  <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">
                    <input type="checkbox" name="active" checked={form.active ?? true} onChange={handleFormChange} className="w-4 h-4 accent-primary" />
                    Active
                  </label>
                  <label className="block text-sm font-semibold text-secondary">Banner Image</label>
                  <input type="file" name="image" accept="image/*" onChange={handleFormChange} className="input-field" />
                </>
              )}
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={handleSave} className="btn-primary flex-1 justify-center shadow-primary">
                <Check size={16} /> {form._id ? 'Save Changes' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
