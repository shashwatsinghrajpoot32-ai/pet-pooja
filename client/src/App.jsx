import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Contexts
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

// Layout
import Navbar from './components/layout/Navbar';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Restaurants from './pages/Restaurants';
import RestaurantDetail from './pages/RestaurantDetail';
import SearchResults from './pages/SearchResults';
import Offers from './pages/Offers';
import MyOrders from './pages/MyOrders';
import OrderTracking from './pages/OrderTracking';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import AdminRoute from './components/layout/AdminRoute';

const App = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <Router>
            <div className="min-h-screen">

              {/* Navbar */}
              <Navbar />

              {/* Main Content */}
              <main className="pt-16">
                <Routes>

                  {/* Home */}
                  <Route
                    path="/"
                    element={<Home />}
                  />

                  {/* Authentication */}
                  <Route
                    path="/login"
                    element={<Login />}
                  />

                  <Route
                    path="/register"
                    element={<Register />}
                  />

                  {/* Restaurants */}
                  <Route
                    path="/restaurants"
                    element={<Restaurants />}
                  />

                  <Route
                    path="/restaurants/:id"
                    element={<RestaurantDetail />}
                  />

                  {/* Search */}
                  <Route
                    path="/search"
                    element={<SearchResults />}
                  />

                  {/* Offers */}
                  <Route
                    path="/offers"
                    element={<Offers />}
                  />

                  {/* Cart */}
                  <Route
                    path="/cart"
                    element={<Cart />}
                  />

                  {/* Checkout */}
                  <Route
                    path="/checkout"
                    element={<Checkout />}
                  />

                  {/* Orders */}
                  <Route
                    path="/orders"
                    element={<MyOrders />}
                  />

                  <Route
                    path="/orders/:id"
                    element={<OrderTracking />}
                  />

                  {/* Profile */}
                  <Route
                    path="/profile"
                    element={<Profile />}
                  />

                  {/* Admin */}
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminDashboard />
                      </AdminRoute>
                    }
                  />

                </Routes>
              </main>

            </div>
          </Router>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;