import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

const AppContent = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    navigate('/dashboard', { replace: true });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    navigate('/', { replace: true });
  
  };


  if (loading) {
    return (
      <div className="App">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }


  return (
    <Routes>
      <Route path="/" element={<Login onLogin={handleLogin} />} />
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <AppLayout user={user} onLogout={handleLogout}>
              <Dashboard />
            </AppLayout>
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
};

const AppLayout = ({ children, user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  return (
    <div className="App">
      <nav className="app-nav">
        <div className="nav-brand">
          <h1>Service Management Dashboard</h1>
        </div>
        <div className="nav-menu">
          {/* <button 
            className={isActive('/dashboard') ? 'nav-btn active' : 'nav-btn'}
            onClick={() => navigate('/dashboard')}
          >
            📊 Dashboard
          </button> */}
        </div>
        <div className="nav-user">
          <span className="user-name">Welcome, {user?.name || 'User'}</span>
          <button className="logout-btn" onClick={onLogout}>
            🚪 Logout
          </button>
        </div>
      </nav>

      <main className="app-main">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
