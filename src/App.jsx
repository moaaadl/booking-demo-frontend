import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Profile from "./Profile";
import Home from "./pages/Home";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
import { getAuthToken } from "./api/httpClient";
import "./index.css";

const hasCachedUserEmail = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const email = user?.email || user?.mail;
    return Boolean(email && String(email).includes("@"));
  } catch {
    return false;
  }
};

const hasValidToken = () => {
  const token = getAuthToken();
  return Boolean(token && token !== "undefined" && token !== "null");
};

const hasActiveSession = () => hasValidToken() || hasCachedUserEmail();

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = hasActiveSession();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const GuestRoute = ({ children }) => {
  return hasActiveSession() ? <Navigate to="/profile" replace /> : children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/password-reset/:token" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
