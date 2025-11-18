// src/App.js
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import AppContent from './pages/AppContent';
import AuthCallback from './components/AuthCallback';
import DebugCallback from './components/DebugCallback';
import UrlDebug from './components/UrlDebug';

// Component bảo vệ route
function ProtectedRoute({ children }) {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (!token || !userStr) {
        clearAuthData();
        if (location.pathname !== '/login') navigate('/login', { replace: true, state: { from: location } });
        return;
      }
      try {
        const userData = JSON.parse(userStr);
        if (!userData.email || !userData.name) {
          clearAuthData();
          if (location.pathname !== '/login') navigate('/login', { replace: true, state: { from: location } });
          return;
        }
        if (!user) login(userData);
      } catch (error) {
        clearAuthData();
        if (location.pathname !== '/login') navigate('/login', { replace: true, state: { from: location } });
      }
    };

    const clearAuthData = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      logout();
    };

    checkAuth();
  }, [navigate, location.pathname, user, login, logout]);

  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const isAuthenticated = !!user || (token && userStr);

  if (!isAuthenticated && location.pathname !== '/login') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

// Component chính
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/debug/callback" element={<DebugCallback />} />
          <Route path="/debug/url" element={<UrlDebug />} />
          <Route path="/debug" element={<UrlDebug />} /> {/* Cho phép truy cập debug khi chưa đăng nhập */}
          <Route path="/" element={<ProtectedRoute><AppContent /></ProtectedRoute>} />
          <Route path="/summarize" element={<ProtectedRoute><AppContent /></ProtectedRoute>} />
          <Route path="/mindmap" element={<ProtectedRoute><AppContent /></ProtectedRoute>} /> {/* Route từ SidebarRight */}
          <Route path="*" element={<ProtectedRoute><Navigate to="/" replace /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;