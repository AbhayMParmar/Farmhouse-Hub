// App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth.jsx';
import './App.css';
import Dashboard from './pages/Dashboard.jsx';
import Admin from './pages/Admin.jsx';
import Owner from './pages/Owner.jsx';
import AddProperty from './pages/AddProperty';
import Booking from './pages/Booking'; // Import the Booking component
import AllProperties from './pages/AllProperties'; // Import the AllProperties component
import BookedProperty from './pages/BookedProperty'; // Import the BookedProperty component
import Landing from './pages/Landing.jsx';
import { useState, useEffect } from 'react';
import axios from 'axios';

const App = () => {
  const [user, setUser] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await axios.get('/api/user/profile', { withCredentials: true });
        setUser(response.data);
      } catch (error) {
        setUser(null);
      } finally {
        setIsAuthChecking(false);
      }
    };
    checkAuth();
  }, []);

  const getRedirectPath = (user) => {
    if (!user) return '/login';
    switch(user.role) {
      case 'admin': return '/admin';
      case 'owner': return '/owner';
      default: return '/dashboard';
    }
  };

  if (isAuthChecking) {
    return (
      <div className="app-loader">
        <div className="loader-content">
          <div className="spinner"></div>
          <p>Restoring session...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Landing user={user} />} />
      <Route path="/register" element={user ? <Navigate to={getRedirectPath(user)} /> : <Auth setUser={setUser} />} />
      <Route path="/login" element={user ? <Navigate to={getRedirectPath(user)} /> : <Auth setUser={setUser} />} />
      
      {/* User-only routes */}
      <Route 
        path="/dashboard" 
        element={
          user?.role === 'user' ? 
            <Dashboard user={user} setUser={setUser} /> : 
            <Navigate to={getRedirectPath(user)} />
        } 
      />
      
      {/* All Properties route - Accessible to all authenticated users */}
      <Route 
        path="/all-properties" 
        element={
          user ? 
            <AllProperties user={user} setUser={setUser} /> : 
            <Navigate to="/login" />
        } 
      />
      
      {/* Booking route - Only for regular users */}
      <Route 
        path="/booking" 
        element={
          user?.role === 'user' ? 
            <Booking user={user} setUser={setUser} /> : 
            <Navigate to={getRedirectPath(user)} />
        } 
      />
      
      {/* Admin-only route */}
      <Route 
        path="/admin" 
        element={
          user?.role === 'admin' ? 
            <Admin user={user} setUser={setUser} /> : 
            <Navigate to={getRedirectPath(user)} />
        } 
      />
      
      {/* Owner-only route */}
      <Route 
        path="/owner" 
        element={
          user?.role === 'owner' ? 
            <Owner user={user} setUser={setUser} /> : 
            <Navigate to={getRedirectPath(user)} />
        } 
      />
      
      {/* Add Property route */}
      <Route 
        path="/add-property" 
        element={
          <AddProperty user={user} setUser={setUser} />
        } 
      />

      {/* Booked Properties route - Only for owners */}
      <Route 
        path="/booked-properties" 
        element={
          user?.role === 'owner' ? 
            <BookedProperty user={user} setUser={setUser} /> : 
            <Navigate to={getRedirectPath(user)} />
        } 
      />

    </Routes>
  );
};

export default App;