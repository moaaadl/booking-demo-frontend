import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Home from './pages/Home';
import GoogleCallback from './pages/Auth/GoogleCallback';
import AdminDashboard from './pages/Admin/Dashboard';
import OrganizerDashboard from './pages/Organizer/Dashboard';
import './index.css';

const getRedirectPath = () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user) return '/login';
  if (user.role === 'admin') return '/admin';
  if (user.role === 'organisateur') return '/organisateur';
  return '/';
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/google/callback" element={<GoogleCallback />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/organisateur" element={<OrganizerDashboard />} />
        <Route path="*" element={<Navigate to={getRedirectPath()} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
