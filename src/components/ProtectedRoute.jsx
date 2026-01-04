// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../services/authService';

const ProtectedRoute = ({ children }) => {
  const isLoggedIn = authService.isLoggedIn();

  if (!isLoggedIn) {
    // Redirect ke login kalo belum login
    console.log('🔒 Not authenticated - Redirecting to login');
    return <Navigate to="/" replace />;
  }

  // Kalo udah login, render component yang diminta
  return children;
};

export default ProtectedRoute;