import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { getAuthToken } from "@/lib/api";
import "./index.css";

const Login = lazy(() => import("./pages/Auth/Login"));
const Register = lazy(() => import("./pages/Auth/Register"));
const Home = lazy(() => import("./pages/Home"));
const EventDetails = lazy(() => import("./pages/EventDetails"));
const SpaceDetails = lazy(() => import("./pages/SpaceDetails"));
const SpaceCheckout = lazy(() => import("./pages/SpaceCheckout"));
const EventCheckout = lazy(() => import("./pages/EventCheckout"));
const GoogleCallback = lazy(() => import("./pages/Auth/GoogleCallback"));
const AdminDashboard = lazy(() => import("./pages/Admin/Dashboard"));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const Events = lazy(() => import("./pages/Admin/AdminEvents"));
const AdminSpaces = lazy(() => import("./pages/Admin/AdminSpaces"));
const Users = lazy(() => import("./pages/Admin/AdminUsers"));
const Bookings = lazy(() => import("./pages/Admin/AdminReservations"));
const AdminProfile = lazy(() => import("./pages/Admin/AdminProfile"));
const OrganizerDashboard = lazy(() => import("./pages/Organizer/Dashboard"));
const OrganizerLayout = lazy(() => import("./components/layouts/OrganizerLayout"));
const OrganizerProfile = lazy(() => import("./pages/Organizer/Profile"));
const Profile = lazy(() => import("./Profile"));
const MyReservations = lazy(() => import("./pages/MyReservations"));
const ForgotPassword = lazy(() => import("./ForgotPassword"));
const ResetPassword = lazy(() => import("./ResetPassword"));
const MyEvents = lazy(() => import("./pages/Organizer/MyEvents"));
const CreateEvent = lazy(() => import("./pages/Organizer/CreateEvent"));
const MySpaces = lazy(() => import("./pages/Organizer/MySpaces"));
const CreateSpace = lazy(() => import("./pages/Organizer/CreateSpace"));
const Participants = lazy(() => import("./pages/Organizer/Participants"));
const Payments = lazy(() => import("./pages/Organizer/Payments"));
const Notifications = lazy(() => import("./pages/Organizer/Notifications"));
const CheckIn = lazy(() => import("./pages/Organizer/CheckIn"));

const hasValidToken = () => {
  const token = getAuthToken();
  return Boolean(token && token !== "undefined" && token !== "null");
};

const hasActiveSession = () => hasValidToken();

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = hasActiveSession();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const RoleRoute = ({ allowedRoles, children }) => {
  if (!hasActiveSession()) {
    return <Navigate to="/login" replace />;
  }

  const user = getStoredUser();
  const role = user?.role;

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={getRedirectPath()} replace />;
  }

  return children;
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
      <Suspense
        fallback={
          <div className="min-h-screen w-full grid place-items-center bg-white">
            <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
        }
      >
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
              <RoleRoute allowedRoles={["admin"]}>
                <AdminLayout />
              </RoleRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="events" element={<Events />} />
            <Route path="spaces" element={<AdminSpaces />} />
            <Route path="users" element={<Users />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="reservations" element={<Bookings />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>
          <Route
            path="/organisateur"
            element={
              <RoleRoute allowedRoles={["organisateur"]}>
                <OrganizerLayout />
              </RoleRoute>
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
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
