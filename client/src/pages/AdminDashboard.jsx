import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  UtensilsCrossed,
  Tag,
  Image,
  ShoppingBag,
  Plus,
  Edit2,
  Trash2,
  LogOut,
  Check,
  X,
  LayoutGrid,
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // ==========================================
  // TABS
  // ==========================================

  const [activeTab, setActiveTab] = useState('overview');

  // ==========================================
  // DATA
  // ==========================================

  const [stats, setStats] = useState({
    restaurants: 0,
    foods: 0,
    orders: 0,
    users: 0,
  });

  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [offers, setOffers] = useState([]);
  const [banners, setBanners] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(false);

  // ==========================================
  // MODAL
  // ==========================================

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [form, setForm] = useState({});
  const [imageFile, setImageFile] = useState(null);

  // ==========================================
  // FETCH ALL DATA
  // ==========================================

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [
        restaurantsResponse,
        foodsResponse,
        offersResponse,
        bannersResponse,
        ordersResponse,
        categoriesResponse,
      ] = await Promise.all([
        api.get('/restaurants'),
        api.get('/foods'),
        api.get('/offers'),
        api.get('/banners'),
        api.get('/orders/all'),

        // Category API
        api.get('/categories').catch(() => ({
          data: {
            success: true,
            data: [],
          },
        })),
      ]);

      // Restaurants
      setRestaurants(
        restaurantsResponse.data?.data || []
      );

      // Foods
      setFoods(
        foodsResponse.data?.data || []
      );

      // Offers
      setOffers(
        offersResponse.data?.data || []
      );

      // Banners
      setBanners(
        bannersResponse.data?.data || []
      );

      // Orders
      setOrders(
        ordersResponse.data?.data || []
      );

      // Categories
      setCategories(
        categoriesResponse.data?.data || []
      );

      // Stats
      setStats({
        restaurants:
          restaurantsResponse.data?.count ||
          restaurantsResponse.data?.data?.length ||
          0,

        foods:
          foodsResponse.data?.count ||
          foodsResponse.data?.data?.length ||
          0,

        orders:
          ordersResponse.data?.count ||
          ordersResponse.data?.data?.length ||
          0,

        users: 0,
      });

    } catch (error) {
      console.error('Dashboard fetch error:', error);
    }
  };

  // ==========================================
  // OPEN MODAL
  // ==========================================

  const openModal = (type, item = {}) => {
    let initialForm = { ...item };

    // Restaurant ID may come populated as an object
    if (
      type === 'food' &&
      initialForm.restaurantId &&
      typeof initialForm.restaurantId === 'object'
    ) {
      initialForm.restaurantId =
        initialForm.restaurantId._id || '';
    }

    // Category may come populated as an object
    if (
      type === 'food' &&
      initialForm.category &&
      typeof initialForm.category === 'object'
    ) {
      initialForm.category =
        initialForm.category._id || '';
    }

    setModalType(type);
    setForm(initialForm);
    setImageFile(null);
    setShowModal(true);
  };

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
    setForm({});
    setImageFile(null);
  };

  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleFormChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
      files,
    } = e.target;

    // File
    if (type === 'file') {
      const file = files?.[0] || null;

      setImageFile(file);

      // IMPORTANT:
      // File को form state में नहीं डालना है.
      // यह अलग imageFile state में जाएगा.
      return;
    }

    // Checkbox
    if (type === 'checkbox') {
      setForm((previous) => ({
        ...previous,
        [name]: checked,
      }));

      return;
    }

    // Normal input
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // SAVE
  // ==========================================

  const handleSave = async () => {
    try {
      if (modalType === 'food') {
        if (!form.restaurantId) {
          addToast('Please select a restaurant', 'error');
          return;
        }

        if (!form.category) {
          addToast('Please select a category', 'error');
          return;
        }
      }

      if (modalType === 'restaurant') {
        const rating = Number(form.rating);
        if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
          addToast('Rating must be between 1 and 5', 'error');
          return;
        }
      }

      setLoading(true);

      const data = new FormData();

      // ======================================
      // Add normal form fields
      // ======================================

      Object.entries(form).forEach(([key, value]) => {
        // Do not send MongoDB/internal fields
        if (
          key === '_id' ||
          key === '__v' ||
          key === 'createdAt' ||
          key === 'updatedAt' ||
          key === 'image'
        ) {
          return;
        }

        // Don't send empty values
        if (
          value === undefined ||
          value === null ||
          value === ''
        ) {
          return;
        }

        // If populated object somehow remains
        if (
          typeof value === 'object' &&
          !Array.isArray(value)
        ) {
          if (value._id) {
            data.append(key, value._id);
          }

          return;
        }

        // Arrays
        if (Array.isArray(value)) {
          data.append(key, JSON.stringify(value));
          return;
        }

        data.append(key, value);
      });

      // ======================================
      // Add image
      // ======================================

      if (imageFile) {
        data.append('image', imageFile);
      }

      // ======================================
      // ENDPOINT
      // ======================================

      let endpoint = '';

      const method = form._id ? 'put' : 'post';

      if (modalType === 'restaurant') {
        endpoint = `/restaurants${
          form._id ? `/${form._id}` : ''
        }`;
      }

      if (modalType === 'food') {
        endpoint = `/foods${
          form._id ? `/${form._id}` : ''
        }`;
      }

      if (modalType === 'offer') {
        endpoint = `/offers${
          form._id ? `/${form._id}` : ''
        }`;
      }

      if (modalType === 'banner') {
        endpoint = `/banners${
          form._id ? `/${form._id}` : ''
        }`;
      }

      if (modalType === 'category') {
        endpoint = `/categories${
          form._id ? `/${form._id}` : ''
        }`;
      }

      // ======================================
      // API REQUEST
      // ======================================

      const response = await api[method](
        endpoint,
        data,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log(
        'Save response:',
        response.data
      );

      addToast(
        `${modalType} ${
          form._id ? 'updated' : 'created'
        } successfully!`,
        'success'
      );

      closeModal();

      await fetchAll();

    } catch (error) {
      console.error(
        'Save error:',
        error
      );

      const message =
        error.response?.data?.message ||
        'Save failed';

      addToast(
        message,
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DELETE
  // ==========================================

  const handleDelete = async (
    type,
    id
  ) => {
    if (!window.confirm('Are you sure?')) {
      return;
    }

    try {
      const endpoints = {
        restaurant: 'restaurants',
        food: 'foods',
        offer: 'offers',
        banner: 'banners',
        category: 'categories',
      };

      await api.delete(
        `/${endpoints[type]}/${id}`
      );

      addToast(
        'Deleted successfully',
        'success'
      );

      await fetchAll();

    } catch (error) {
      console.error(
        'Delete error:',
        error
      );

      addToast(
        error.response?.data?.message ||
          'Delete failed',
        'error'
      );
    }
  };

  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

  const updateOrderStatus = async (
    orderId,
    status
  ) => {
    try {
      await api.put(
        `/orders/${orderId}/status`,
        {
          status,
        }
      );

      addToast(
        'Order status updated!',
        'success'
      );

      await fetchAll();

    } catch (error) {
      console.error(
        'Order status error:',
        error
      );

      addToast(
        error.response?.data?.message ||
          'Failed to update',
        'error'
      );
    }
  };

  // ==========================================
  // NAV ITEMS
  // ==========================================

  const navItems = [
    {
      key: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
    },
    {
      key: 'restaurants',
      label: 'Restaurants',
      icon: Store,
    },
    {
      key: 'foods',
      label: 'Food',
      icon: UtensilsCrossed,
    },
    {
      key: 'categories',
      label: 'Categories',
      icon: LayoutGrid,
    },
    {
      key: 'offers',
      label: 'Offers',
      icon: Tag,
    },
    {
      key: 'banners',
      label: 'Banners',
      icon: Image,
    },
    {
      key: 'orders',
      label: 'Orders',
      icon: ShoppingBag,
    },
  ];

  // ==========================================
  // RETURN
  // ==========================================

  return (
    <div className="flex min-h-screen bg-background">

      {/* ======================================
          SIDEBAR
      ====================================== */}

      <aside className="w-64 bg-secondary flex-shrink-0 flex flex-col min-h-screen sticky top-0">

        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">

            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <UtensilsCrossed
                size={20}
                className="text-white"
              />
            </div>

            <div>
              <p className="font-black text-white text-base">
                Pet Pooja
              </p>

              <p className="text-primary text-xs">
                Admin Panel
              </p>
            </div>

          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">

          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.key}
                onClick={() =>
                  setActiveTab(item.key)
                }
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.key
                    ? 'bg-primary text-white shadow-primary/30 shadow-md'
                    : 'text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}

        </nav>

        {/* User / Logout */}
        <div className="p-4 border-t border-white/10">

          <div className="flex items-center gap-3 mb-3 px-2">

            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
              <span className="text-primary text-sm font-bold">
                {user?.name?.[0] || 'A'}
              </span>
            </div>

            <div className="min-w-0">

              <p className="text-white text-sm font-semibold truncate">
                {user?.name || 'Admin'}
              </p>

              <p className="text-gray-400 text-xs">
                Admin
              </p>

            </div>

          </div>

          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all text-sm"
          >
            <LogOut size={16} />
            Sign Out
          </button>

        </div>

      </aside>


      {/* ======================================
          MAIN CONTENT
      ====================================== */}

      <main className="flex-1 p-8 overflow-auto">

        {/* ====================================
            OVERVIEW
        ==================================== */}

        {activeTab === 'overview' && (
          <div className="animate-fade-in-up">

            <h1 className="text-2xl font-black text-secondary mb-2">
              Dashboard Overview
            </h1>

            <p className="text-secondary-light mb-8">
              Welcome back, {user?.name || 'Admin'}!
            </p>


            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

              {[
                {
                  label: 'Restaurants',
                  value: restaurants.length,
                  color: 'bg-blue-50 text-blue-600',
                  icon: Store,
                },
                {
                  label: 'Food Items',
                  value: foods.length,
                  color: 'bg-green-50 text-green-600',
                  icon: UtensilsCrossed,
                },
                {
                  label: 'Orders',
                  value: orders.length,
                  color: 'bg-orange-50 text-primary',
                  icon: ShoppingBag,
                },
                {
                  label: 'Active Offers',
                  value: offers.filter(
                    (offer) => offer.active
                  ).length,
                  color: 'bg-purple-50 text-purple-600',
                  icon: Tag,
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="card p-5"
                  >

                    <div
                      className={`w-11 h-11 ${stat.color} rounded-xl flex items-center justify-center mb-4`}
                    >
                      <Icon size={22} />
                    </div>

                    <p className="text-3xl font-black text-secondary">
                      {stat.value}
                    </p>

                    <p className="text-secondary-light text-sm mt-1">
                      {stat.label}
                    </p>

                  </div>
                );
              })}

            </div>


            {/* Recent Orders */}
            <div className="card p-6">

              <h2 className="font-bold text-secondary text-lg mb-5">
                Recent Orders
              </h2>

              {orders.length === 0 ? (
                <p className="text-secondary-light text-sm">
                  No orders yet
                </p>
              ) : (
                orders.slice(0, 5).map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                  >

                    <div>

                      <p className="font-semibold text-secondary text-sm">
                        #
                        {order._id
                          ?.slice(-6)
                          .toUpperCase()}
                      </p>

                      <p className="text-secondary-light text-xs">
                        {order.items?.length || 0}{' '}
                        item(s) • ₹
                        {order.totalAmount || 0}
                      </p>

                    </div>

                    <select
                      value={
                        order.orderStatus ||
                        'PLACED'
                      }
                      onChange={(e) =>
                        updateOrderStatus(
                          order._id,
                          e.target.value
                        )
                      }
                      className="text-xs font-semibold border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      {ORDER_STATUSES.map(
                        (status) => (
                          <option
                            key={status}
                            value={status}
                          >
                            {status.replace(
                              /_/g,
                              ' '
                            )}
                          </option>
                        )
                      )}
                    </select>

                  </div>
                ))
              )}

            </div>

          </div>
        )}


        {/* ====================================
            RESTAURANTS
        ==================================== */}

        {activeTab === 'restaurants' && (
          <div className="animate-fade-in-up">

            <div className="flex items-center justify-between mb-6">

              <h1 className="text-2xl font-black text-secondary">
                Restaurants
              </h1>

              <button
                onClick={() =>
                  openModal('restaurant')
                }
                className="btn-primary"
              >
                <Plus size={16} />
                Add Restaurant
              </button>

            </div>


            <div className="card overflow-hidden">

              <table className="w-full">

                <thead className="bg-gray-50 border-b border-gray-100">

                  <tr>
                    {[
                      'Name',
                      'Cuisine',
                      'Rating',
                      'Delivery',
                      'Status',
                      'Actions',
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="text-left text-xs font-bold text-secondary-light uppercase tracking-wider px-5 py-4"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                  {restaurants.length === 0 ? (

                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-10 text-secondary-light"
                      >
                        No restaurants yet
                      </td>
                    </tr>

                  ) : (

                    restaurants.map((restaurant) => (

                      <tr
                        key={restaurant._id}
                        className="hover:bg-gray-50 transition-colors"
                      >

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            <div className="w-10 h-10 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">

                              {restaurant.image ? (

                                <img
                                  src={restaurant.image}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />

                              ) : (

                                <span className="flex items-center justify-center h-full text-xl">
                                  🍽️
                                </span>

                              )}

                            </div>

                            <span className="font-semibold text-secondary text-sm">
                              {restaurant.name}
                            </span>

                          </div>

                        </td>


                        <td className="px-5 py-4 text-secondary-light text-sm">
                          {Array.isArray(
                            restaurant.cuisine
                          )
                            ? restaurant.cuisine.join(
                                ', '
                              )
                            : restaurant.cuisine ||
                              '—'}
                        </td>


                        <td className="px-5 py-4 text-secondary text-sm font-semibold">
                          ⭐{' '}
                          {Number(
                            restaurant.rating || 0
                          ).toFixed(1)}
                        </td>


                        <td className="px-5 py-4 text-secondary-light text-sm">
                          {restaurant.deliveryTime ||
                            '—'}{' '}
                          mins
                        </td>


                        <td className="px-5 py-4">

                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                              restaurant.isActive
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-error'
                            }`}
                          >
                            {restaurant.isActive
                              ? 'Active'
                              : 'Inactive'}
                          </span>

                        </td>


                        <td className="px-5 py-4">

                          <div className="flex gap-2">

                            <button
                              onClick={() =>
                                openModal(
                                  'restaurant',
                                  restaurant
                                )
                              }
                              className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-100 transition-colors"
                            >
                              <Edit2 size={14} />
                            </button>


                            <button
                              onClick={() =>
                                handleDelete(
                                  'restaurant',
                                  restaurant._id
                                )
                              }
                              className="w-8 h-8 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))
                  )}

                </tbody>

              </table>

            </div>

          </div>
        )}


        {/* ====================================
            FOODS
        ==================================== */}

        {activeTab === 'foods' && (
          <div className="animate-fade-in-up">

            <div className="flex items-center justify-between mb-6">

              <h1 className="text-2xl font-black text-secondary">
                Food Items
              </h1>

              <button
                onClick={() =>
                  openModal('food')
                }
                className="btn-primary"
              >
                <Plus size={16} />
                Add Food
              </button>

            </div>


            <div className="card overflow-hidden">

              <table className="w-full">

                <thead className="bg-gray-50 border-b border-gray-100">

                  <tr>

                    {[
                      'Item',
                      'Category',
                      'Price',
                      'Discount',
                      'Veg',
                      'Available',
                      'Actions',
                    ].map((heading) => (

                      <th
                        key={heading}
                        className="text-left text-xs font-bold text-secondary-light uppercase tracking-wider px-5 py-4"
                      >
                        {heading}
                      </th>

                    ))}

                  </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                  {foods.length === 0 ? (

                    <tr>
                      <td
                        colSpan={7}
                        className="text-center py-10 text-secondary-light"
                      >
                        No food items yet
                      </td>
                    </tr>

                  ) : (

                    foods.map((food) => (

                      <tr
                        key={food._id}
                        className="hover:bg-gray-50 transition-colors"
                      >

                        {/* Item */}
                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            <div className="w-10 h-10 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">

                              {food.image &&
                              food.image !==
                                'no-photo.jpg' ? (

                                <img
                                  src={food.image}
                                  alt={food.name}
                                  className="w-full h-full object-cover"
                                />

                              ) : (

                                <span className="flex items-center justify-center h-full text-xl">
                                  🍕
                                </span>

                              )}

                            </div>

                            <span className="font-semibold text-secondary text-sm">
                              {food.name}
                            </span>

                          </div>

                        </td>


                        {/* Category */}
                        <td className="px-5 py-4 text-secondary-light text-sm">

                          {food.category?.name ||
                            (typeof food.category ===
                            'string'
                              ? food.category
                              : '—')}

                        </td>


                        {/* Price */}
                        <td className="px-5 py-4 text-secondary font-semibold text-sm">
                          ₹{food.price}
                        </td>


                        {/* Discount */}
                        <td className="px-5 py-4 text-green-600 text-sm">
                          {food.discountPrice
                            ? `₹${food.discountPrice}`
                            : '—'}
                        </td>


                        {/* Veg */}
                        <td className="px-5 py-4">

                          <span
                            className={`px-2 py-0.5 rounded-lg text-xs font-bold ${
                              food.isVeg
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-error'
                            }`}
                          >
                            {food.isVeg
                              ? 'Veg'
                              : 'Non-Veg'}
                          </span>

                        </td>


                        {/* Available */}
                        <td className="px-5 py-4">

                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                              food.isAvailable
                                ? 'bg-green-50 text-green-700'
                                : 'bg-gray-100 text-secondary-light'
                            }`}
                          >
                            {food.isAvailable
                              ? 'Yes'
                              : 'No'}
                          </span>

                        </td>


                        {/* Actions */}
                        <td className="px-5 py-4">

                          <div className="flex gap-2">

                            <button
                              onClick={() =>
                                openModal(
                                  'food',
                                  food
                                )
                              }
                              className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-100"
                            >
                              <Edit2 size={14} />
                            </button>


                            <button
                              onClick={() =>
                                handleDelete(
                                  'food',
                                  food._id
                                )
                              }
                              className="w-8 h-8 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100"
                            >
                              <Trash2 size={14} />
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))
                  )}

                </tbody>

              </table>

            </div>

          </div>
        )}


        {/* ====================================
            CATEGORIES
        ==================================== */}

        {activeTab === 'categories' && (
          <div className="animate-fade-in-up">

            <div className="flex items-center justify-between mb-6">

              <div>
                <h1 className="text-2xl font-black text-secondary">
                  Categories
                </h1>
                <p className="text-secondary-light text-sm mt-1">
                  These show up as the craving icons on the home page (Pizza, Salad, Biryani...)
                </p>
              </div>

              <button
                onClick={() =>
                  openModal('category')
                }
                className="btn-primary"
              >
                <Plus size={16} />
                Add Category
              </button>

            </div>


            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">

              {categories.length === 0 ? (

                <p className="text-secondary-light col-span-4 text-center py-12">
                  No categories yet. Add your first one!
                </p>

              ) : (

                categories.map((category) => (

                  <div
                    key={category._id}
                    className="card p-4 flex flex-col items-center text-center gap-3"
                  >

                    <div className="w-16 h-16 bg-primary/10 rounded-2xl overflow-hidden flex items-center justify-center text-3xl">

                      {category.imageUrl &&
                      category.imageUrl !== 'no-photo.jpg' ? (

                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="w-full h-full object-cover"
                        />

                      ) : (

                        <span>🍽️</span>

                      )}

                    </div>

                    <span className="font-semibold text-secondary text-sm">
                      {category.name}
                    </span>

                    <div className="flex gap-2">

                      <button
                        onClick={() =>
                          openModal(
                            'category',
                            category
                          )
                        }
                        className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-100 transition-colors"
                      >
                        <Edit2 size={14} />
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(
                            'category',
                            category._id
                          )
                        }
                        className="w-8 h-8 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>

                    </div>

                  </div>

                ))
              )}

            </div>

          </div>
        )}


        {/* ====================================
            OFFERS
        ==================================== */}

        {activeTab === 'offers' && (
          <div className="animate-fade-in-up">

            <div className="flex items-center justify-between mb-6">

              <h1 className="text-2xl font-black text-secondary">
                Offers
              </h1>

              <button
                onClick={() =>
                  openModal('offer')
                }
                className="btn-primary"
              >
                <Plus size={16} />
                New Offer
              </button>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

              {offers.length === 0 ? (

                <p className="text-secondary-light col-span-3 text-center py-12">
                  No offers yet. Create one!
                </p>

              ) : (

                offers.map((offer) => (

                  <div
                    key={offer._id}
                    className="card p-5"
                  >

                    <div className="flex justify-between items-start mb-3">

                      <div>

                        <p className="font-bold text-secondary">
                          {offer.title}
                        </p>

                        <p className="text-xs text-secondary-light mt-1">
                          {offer.description}
                        </p>

                      </div>


                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold flex-shrink-0 ml-3 ${
                          offer.active
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-secondary-light'
                        }`}
                      >
                        {offer.active
                          ? 'Active'
                          : 'Inactive'}
                      </span>

                    </div>


                    <p className="text-primary font-black text-2xl">

                      {offer.discountType ===
                      'PERCENTAGE'
                        ? `${offer.discountValue}% OFF`
                        : `₹${offer.discountValue} OFF`}

                    </p>


                    <div className="flex gap-2 mt-4">

                      <button
                        onClick={() =>
                          openModal(
                            'offer',
                            offer
                          )
                        }
                        className="btn-secondary !py-2 !px-3 text-xs flex-1 justify-center"
                      >
                        <Edit2 size={13} />
                        Edit
                      </button>


                      <button
                        onClick={() =>
                          handleDelete(
                            'offer',
                            offer._id
                          )
                        }
                        className="w-9 h-9 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100 flex-shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>

                    </div>

                  </div>

                ))
              )}

            </div>

          </div>
        )}


        {/* ====================================
            BANNERS
        ==================================== */}

        {activeTab === 'banners' && (
          <div className="animate-fade-in-up">

            <div className="flex items-center justify-between mb-6">

              <h1 className="text-2xl font-black text-secondary">
                Hero Banners
              </h1>

              <button
                onClick={() =>
                  openModal('banner')
                }
                className="btn-primary"
              >
                <Plus size={16} />
                Add Banner
              </button>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {banners.length === 0 ? (

                <p className="text-secondary-light col-span-2 text-center py-12">
                  No banners yet. Add your hero images!
                </p>

              ) : (

                banners.map((banner) => (

                  <div
                    key={banner._id}
                    className="card overflow-hidden"
                  >

                    <div className="relative h-44">

                      <img
                        src={banner.image}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                      <div className="absolute bottom-3 left-4 right-4">

                        <p className="text-white font-bold">
                          {banner.title}
                        </p>

                        <p className="text-white/70 text-sm">
                          {banner.subtitle}
                        </p>

                      </div>


                      <span
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold ${
                          banner.active
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-800 text-white'
                        }`}
                      >
                        {banner.active
                          ? 'Active'
                          : 'Inactive'}
                      </span>

                    </div>


                    <div className="p-4 flex gap-2">

                      <button
                        onClick={() =>
                          openModal(
                            'banner',
                            banner
                          )
                        }
                        className="btn-secondary !py-2 !px-3 text-xs flex-1 justify-center"
                      >
                        <Edit2 size={13} />
                        Edit
                      </button>


                      <button
                        onClick={() =>
                          handleDelete(
                            'banner',
                            banner._id
                          )
                        }
                        className="w-9 h-9 bg-red-50 text-error rounded-xl flex items-center justify-center hover:bg-red-100"
                      >
                        <Trash2 size={14} />
                      </button>

                    </div>

                  </div>

                ))
              )}

            </div>

          </div>
        )}


        {/* ====================================
            ORDERS
        ==================================== */}

        {activeTab === 'orders' && (
          <div className="animate-fade-in-up">

            <h1 className="text-2xl font-black text-secondary mb-6">
              Orders Management
            </h1>


            <div className="card overflow-hidden">

              <table className="w-full">

                <thead className="bg-gray-50 border-b border-gray-100">

                  <tr>

                    {[
                      'Order ID',
                      'Items',
                      'Total',
                      'Customer',
                      'Date',
                      'Status',
                    ].map((heading) => (

                      <th
                        key={heading}
                        className="text-left text-xs font-bold text-secondary-light uppercase tracking-wider px-5 py-4"
                      >
                        {heading}
                      </th>

                    ))}

                  </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                  {orders.length === 0 ? (

                    <tr>

                      <td
                        colSpan={6}
                        className="text-center py-10 text-secondary-light"
                      >
                        No orders yet
                      </td>

                    </tr>

                  ) : (

                    orders.map((order) => (

                      <tr
                        key={order._id}
                        className="hover:bg-gray-50 transition-colors"
                      >

                        <td className="px-5 py-4 font-mono text-xs text-secondary font-semibold">
                          #
                          {order._id
                            ?.slice(-6)
                            .toUpperCase()}
                        </td>


                        <td className="px-5 py-4 text-secondary-light text-sm">
                          {order.items?.length || 0}{' '}
                          item(s)
                        </td>


                        <td className="px-5 py-4 font-bold text-secondary">
                          ₹
                          {order.totalAmount || 0}
                        </td>


                        <td className="px-5 py-4 text-secondary-light text-sm">
                          {order.userId?.name ||
                            order.user?.name ||
                            '—'}
                        </td>


                        <td className="px-5 py-4 text-secondary-light text-xs">
                          {order.createdAt
                            ? new Date(
                                order.createdAt
                              ).toLocaleDateString()
                            : '—'}
                        </td>


                        <td className="px-5 py-4">

                          <select
                            value={
                              order.orderStatus ||
                              'PLACED'
                            }
                            onChange={(e) =>
                              updateOrderStatus(
                                order._id,
                                e.target.value
                              )
                            }
                            className="text-xs font-semibold border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40"
                          >

                            {ORDER_STATUSES.map(
                              (status) => (

                                <option
                                  key={status}
                                  value={status}
                                >
                                  {status.replace(
                                    /_/g,
                                    ' '
                                  )}
                                </option>

                              )
                            )}

                          </select>

                        </td>

                      </tr>

                    ))
                  )}

                </tbody>

              </table>

            </div>

          </div>
        )}

      </main>


      {/* ======================================
          MODAL
      ====================================== */}

      {showModal && (

        <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4">

          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          />


          {/* Modal */}
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg z-10 max-h-[90vh] overflow-y-auto animate-scale-in">

            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">

              <h3 className="font-black text-secondary text-lg capitalize">

                {form._id
                  ? 'Edit'
                  : 'Add'}{' '}

                {modalType}

              </h3>


              <button
                onClick={closeModal}
                className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
              >
                <X size={16} />
              </button>

            </div>


            {/* Form */}
            <div className="p-6 space-y-4">


              {/* ==================================
                  RESTAURANT FIELDS
              ================================== */}

              {modalType === 'restaurant' && (
                <>

                  <input
                    name="name"
                    value={form.name || ''}
                    onChange={handleFormChange}
                    placeholder="Restaurant Name *"
                    className="input-field"
                    required
                  />


                  <input
                    name="description"
                    value={
                      form.description || ''
                    }
                    onChange={handleFormChange}
                    placeholder="Description *"
                    className="input-field"
                    required
                  />


                  <input
                    name="cuisine"
                    value={
                      Array.isArray(
                        form.cuisine
                      )
                        ? form.cuisine.join(
                            ', '
                          )
                        : form.cuisine || ''
                    }
                    onChange={handleFormChange}
                    placeholder="Cuisines (comma separated) *"
                    className="input-field"
                  />


                  <div className="grid grid-cols-2 gap-4">

                    <input
                      name="deliveryTime"
                      type="number"
                      min="1"
                      value={
                        form.deliveryTime ?? ''
                      }
                      onChange={handleFormChange}
                      placeholder="Delivery Time (mins)"
                      className="input-field"
                      required
                    />


                    <input
                      name="priceForTwo"
                      type="number"
                      min="0"
                      value={
                        form.priceForTwo ?? ''
                      }
                      onChange={handleFormChange}
                      placeholder="Price for Two (₹)"
                      className="input-field"
                      required
                    />

                  </div>


                  {/* Rating */}
                  <input
                    name="rating"
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    value={form.rating ?? ''}
                    onChange={handleFormChange}
                    placeholder="Rating (1–5)"
                    className="input-field"
                    required
                  />


                  <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">

                    <input
                      type="checkbox"
                      name="isActive"
                      checked={
                        form.isActive ?? true
                      }
                      onChange={handleFormChange}
                      className="w-4 h-4 accent-primary"
                    />

                    Active

                  </label>


                  <label className="block text-sm font-semibold text-secondary mb-1">
                    Restaurant Image
                  </label>


                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={handleFormChange}
                    className="input-field"
                  />

                </>
              )}


              {/* ==================================
                  FOOD FIELDS
              ================================== */}

              {modalType === 'food' && (
                <>

                  {/* Food Name */}
                  <input
                    name="name"
                    value={form.name || ''}
                    onChange={handleFormChange}
                    placeholder="Food Name *"
                    className="input-field"
                    required
                  />


                  {/* Description */}
                  <textarea
                    name="description"
                    value={
                      form.description || ''
                    }
                    onChange={handleFormChange}
                    placeholder="Description *"
                    className="input-field"
                    rows={3}
                    required
                  />


                  {/* Restaurant */}
                  <select
                    name="restaurantId"
                    value={
                      typeof form.restaurantId === 'object'
                        ? form.restaurantId?._id || ''
                        : form.restaurantId || ''
                    }
                    onChange={handleFormChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select Restaurant *</option>

                    {restaurants.length === 0 ? (
                      <option value="" disabled>
                        No restaurants found
                      </option>
                    ) : (
                      restaurants.map((restaurant) => (
                        <option key={restaurant._id} value={restaurant._id}>
                          {restaurant.name}
                        </option>
                      ))
                    )}
                  </select>


                  {/* Category */}
                  <select
                    name="category"
                    value={
                      typeof form.category ===
                      'object'
                        ? form.category?._id ||
                          ''
                        : form.category || ''
                    }
                    onChange={handleFormChange}
                    className="input-field"
                    required
                  >

                    <option value="">
                      Select Category *
                    </option>


                    {categories.length === 0 ? (

                      <option
                        value=""
                        disabled
                      >
                        No categories found
                      </option>

                    ) : (

                      categories.map(
                        (category) => (

                          <option
                            key={category._id}
                            value={
                              category._id
                            }
                          >
                            {category.name}
                          </option>

                        )
                      )

                    )}

                  </select>


                  {/* Price */}
                  <div className="grid grid-cols-2 gap-4">

                    <input
                      name="price"
                      type="number"
                      min="0"
                      value={
                        form.price ?? ''
                      }
                      onChange={handleFormChange}
                      placeholder="Price (₹) *"
                      className="input-field"
                      required
                    />


                    <input
                      name="discountPrice"
                      type="number"
                      min="0"
                      value={
                        form.discountPrice ??
                        ''
                      }
                      onChange={handleFormChange}
                      placeholder="Discount Price"
                      className="input-field"
                    />

                  </div>


                  {/* Preparation Time */}
                  <input
                    name="preparationTime"
                    type="number"
                    min="0"
                    value={
                      form.preparationTime ??
                      ''
                    }
                    onChange={handleFormChange}
                    placeholder="Preparation Time (minutes)"
                    className="input-field"
                  />


                  {/* Veg / Available */}
                  <div className="flex items-center gap-5">

                    <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">

                      <input
                        type="checkbox"
                        name="isVeg"
                        checked={
                          form.isVeg ?? true
                        }
                        onChange={
                          handleFormChange
                        }
                        className="w-4 h-4 accent-primary"
                      />

                      Vegetarian

                    </label>


                    <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">

                      <input
                        type="checkbox"
                        name="isAvailable"
                        checked={
                          form.isAvailable ??
                          true
                        }
                        onChange={
                          handleFormChange
                        }
                        className="w-4 h-4 accent-primary"
                      />

                      Available

                    </label>

                  </div>


                  {/* Food Image */}
                  <div>

                    <label className="block text-sm font-semibold text-secondary mb-1">
                      Food Image
                    </label>


                    <input
                      type="file"
                      name="image"
                      accept="image/*"
                      onChange={handleFormChange}
                      className="input-field"
                    />


                    {/* Current Image */}
                    {form.image &&
                      !imageFile && (
                        <div className="mt-3">

                          <p className="text-xs text-secondary-light mb-2">
                            Current Image
                          </p>

                          <img
                            src={form.image}
                            alt={
                              form.name ||
                              'Food'
                            }
                            className="w-24 h-24 object-cover rounded-xl"
                          />

                        </div>
                      )}


                    {/* New Image */}
                    {imageFile && (
                      <p className="text-xs text-green-600 mt-2">
                        New image selected:{' '}
                        {imageFile.name}
                      </p>
                    )}

                  </div>

                </>
              )}


              {/* ==================================
                  OFFER FIELDS
              ================================== */}

              {modalType === 'offer' && (
                <>

                  <input
                    name="title"
                    value={
                      form.title || ''
                    }
                    onChange={handleFormChange}
                    placeholder="Offer Title *"
                    className="input-field"
                    required
                  />


                  <textarea
                    name="description"
                    value={
                      form.description ||
                      ''
                    }
                    onChange={handleFormChange}
                    placeholder="Description *"
                    className="input-field"
                    rows={2}
                  />


                  <div className="grid grid-cols-2 gap-4">

                    <select
                      name="discountType"
                      value={
                        form.discountType ||
                        'PERCENTAGE'
                      }
                      onChange={
                        handleFormChange
                      }
                      className="input-field"
                    >

                      <option value="PERCENTAGE">
                        Percentage
                      </option>

                      <option value="FLAT">
                        Flat
                      </option>

                    </select>


                    <input
                      name="discountValue"
                      type="number"
                      value={
                        form.discountValue ??
                        ''
                      }
                      onChange={
                        handleFormChange
                      }
                      placeholder="Discount Value *"
                      className="input-field"
                    />

                  </div>


                  <div className="grid grid-cols-2 gap-4">

                    <input
                      name="originalPrice"
                      type="number"
                      value={
                        form.originalPrice ??
                        ''
                      }
                      onChange={
                        handleFormChange
                      }
                      placeholder="Original Price"
                      className="input-field"
                    />


                    <input
                      name="discountedPrice"
                      type="number"
                      value={
                        form.discountedPrice ??
                        ''
                      }
                      onChange={
                        handleFormChange
                      }
                      placeholder="Discounted Price"
                      className="input-field"
                    />

                  </div>


                  <input
                    name="expiryDate"
                    type="date"
                    value={
                      form.expiryDate
                        ?.slice(0, 10) || ''
                    }
                    onChange={
                      handleFormChange
                    }
                    className="input-field"
                  />


                  <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">

                    <input
                      type="checkbox"
                      name="active"
                      checked={
                        form.active ?? true
                      }
                      onChange={
                        handleFormChange
                      }
                      className="w-4 h-4 accent-primary"
                    />

                    Active

                  </label>


                  <label className="block text-sm font-semibold text-secondary">
                    Offer Image
                  </label>


                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={
                      handleFormChange
                    }
                    className="input-field"
                  />

                </>
              )}


              {/* ==================================
                  BANNER FIELDS
              ================================== */}

              {modalType === 'banner' && (
                <>

                  <input
                    name="title"
                    value={
                      form.title || ''
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="Banner Title *"
                    className="input-field"
                    required
                  />


                  <input
                    name="subtitle"
                    value={
                      form.subtitle || ''
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="Subtitle"
                    className="input-field"
                  />


                  <input
                    name="offerText"
                    value={
                      form.offerText || ''
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="Offer Text (e.g. 50% OFF)"
                    className="input-field"
                  />


                  <input
                    name="buttonText"
                    value={
                      form.buttonText || ''
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="Button Text"
                    className="input-field"
                  />


                  <input
                    name="priority"
                    type="number"
                    value={
                      form.priority ?? 0
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="Priority (higher = shown first)"
                    className="input-field"
                  />


                  <label className="flex items-center gap-2 text-sm font-medium text-secondary cursor-pointer">

                    <input
                      type="checkbox"
                      name="active"
                      checked={
                        form.active ?? true
                      }
                      onChange={
                        handleFormChange
                      }
                      className="w-4 h-4 accent-primary"
                    />

                    Active

                  </label>


                  <label className="block text-sm font-semibold text-secondary">
                    Banner Image
                  </label>


                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={
                      handleFormChange
                    }
                    className="input-field"
                  />

                </>
              )}


              {/* ==================================
                  CATEGORY FIELDS
              ================================== */}

              {modalType === 'category' && (
                <>

                  <input
                    name="name"
                    value={form.name || ''}
                    onChange={handleFormChange}
                    placeholder="Category Name (e.g. Salad, Pizza) *"
                    className="input-field"
                    required
                  />

                  <label className="block text-sm font-semibold text-secondary mb-1">
                    Category Image
                  </label>

                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={handleFormChange}
                    className="input-field"
                  />

                  {/* Current Image */}
                  {form.imageUrl &&
                    form.imageUrl !== 'no-photo.jpg' &&
                    !imageFile && (
                      <div className="mt-3">

                        <p className="text-xs text-secondary-light mb-2">
                          Current Image
                        </p>

                        <img
                          src={form.imageUrl}
                          alt={form.name || 'Category'}
                          className="w-20 h-20 object-cover rounded-xl"
                        />

                      </div>
                    )}

                  {/* New Image */}
                  {imageFile && (
                    <p className="text-xs text-green-600 mt-2">
                      New image selected: {imageFile.name}
                    </p>
                  )}

                </>
              )}

            </div>


            {/* ====================================
                MODAL FOOTER
            ==================================== */}

            <div className="p-6 border-t border-gray-100 flex gap-3">

              <button
                onClick={closeModal}
                disabled={loading}
                className="btn-secondary flex-1 justify-center"
              >
                Cancel
              </button>


              <button
                onClick={handleSave}
                disabled={loading}
                className={`btn-primary flex-1 justify-center shadow-primary ${
                  loading
                    ? 'opacity-60 cursor-not-allowed'
                    : ''
                }`}
              >

                <Check size={16} />

                {loading
                  ? 'Saving...'
                  : form._id
                  ? 'Save Changes'
                  : 'Create'}

              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default AdminDashboard; 