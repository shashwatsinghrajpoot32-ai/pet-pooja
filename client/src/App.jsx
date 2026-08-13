import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen">
          {/* Navbar will go here */}
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<div className="p-8"><h1>Welcome to Pet Pooja!</h1><p>Har Bite Mein Khushi!</p></div>} />
              <Route path="/login" element={<div>Login Page</div>} />
              <Route path="/register" element={<div>Register Page</div>} />
              {/* Add Protected and Admin routes here */}
            </Routes>
          </main>
          {/* Footer will go here */}
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
