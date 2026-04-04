import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails"; // Import ajouté
import SpaceDetails from "./pages/SpaceDetails";
import SpaceCheckout from "./pages/SpaceCheckout";
import EventCheckout from "./pages/EventCheckout";
import GoogleCallback from "./pages/Auth/GoogleCallback";
import AdminDashboard from "./pages/Admin/Dashboard";
import OrganizerDashboard from "./pages/Organizer/Dashboard";
import OrganizerLayout from "./components/layouts/OrganizerLayout";
import OrganizerProfile from "./pages/Organizer/Profile";
import Profile from "./Profile";
import MyReservations from "./pages/MyReservations";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
import MyEvents from "./pages/Organizer/MyEvents";
import CreateEvent from "./pages/Organizer/CreateEvent";
import MySpaces from "./pages/Organizer/MySpaces";
import CreateSpace from "./pages/Organizer/CreateSpace";
import Participants from "./pages/Organizer/Participants";
import Payments from "./pages/Organizer/Payments";
import Notifications from "./pages/Organizer/Notifications";
import CheckIn from "./pages/Organizer/CheckIn";
import { getAuthToken } from "@/lib/api";
import "./index.css";

const hasValidToken = () => {
  const token = getAuthToken();
  return Boolean(token && token !== "undefined" && token !== "null");
};

const hasActiveSession = () => hasValidToken();

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = hasActiveSession();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const getRedirectPath = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (user?.role === "admin") return "/admin";
    if (user?.role === "organisateur") return "/organisateur";
    return "/";
  } catch {
    return "/";
  }
};

const GuestRoute = ({ children }) => {
  return hasActiveSession() ? (
    <Navigate to={getRedirectPath()} replace />
  ) : (
    children
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Home />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/spaces/:id" element={<SpaceDetails />} />
        <Route
          path="/spaces/:id/checkout"
          element={
            <ProtectedRoute>
              <SpaceCheckout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events/:id/checkout"
          element={
            <ProtectedRoute>
              <EventCheckout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mes-reservations"
          element={
            <ProtectedRoute>
              <MyReservations />
            </ProtectedRoute>
          }
        />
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
        <Route path="/auth/google/callback" element={<GoogleCallback />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organisateur"
          element={
            <ProtectedRoute>
              <OrganizerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OrganizerDashboard />} />
          <Route path="events" element={<MyEvents />} />
          <Route path="spaces" element={<MySpaces />} />
          <Route path="create-space" element={<CreateSpace />} />
          <Route path="participants" element={<Participants />} />
          <Route path="paiements" element={<Payments />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="check-in" element={<CheckIn />} />
          <Route path="create" element={<CreateEvent />} />
          <Route path="profil" element={<OrganizerProfile />} />
        </Route>
        <Route
          path="/forgot-password"
          element={
            <GuestRoute>
              <ForgotPassword />
            </GuestRoute>
          }
        />
        <Route
          path="/password-reset/:token"
          element={
            <GuestRoute>
              <ResetPassword />
            </GuestRoute>
          }
        />
        <Route path="*" element={<Navigate to={getRedirectPath()} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
