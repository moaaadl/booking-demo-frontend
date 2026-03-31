import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api, { setAuthToken, getAuthToken } from "@/lib/api";
import { getProfileImage, getMyProfile } from "@/services/profileService";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!getAuthToken());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });
  const dropdownRef = useRef(null);

  // Re-check auth on every route change AND read fresh user from localStorage
  useEffect(() => {
    const token = getAuthToken();
    setIsLoggedIn(!!token);

    // Always re-read user from localStorage (covers login redirect)
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      if (storedUser) setUser(storedUser);
    } catch { /* ignore */ }

    if (token) {
      // Fetch fresh profile in the background to update any outdated data
      getMyProfile()
        .then((profile) => {
          if (profile && Object.keys(profile).length > 0) {
            setUser(profile);
            localStorage.setItem("user", JSON.stringify(profile));
          }
        })
        .catch(() => { });
    } else {
      setUser(null);
    }

    setIsDropdownOpen(false);
  }, [location]);

  // Listen for auth changes from same-tab (login/logout dispatches this)
  useEffect(() => {
    const handleAuthChange = () => {
      const token = getAuthToken();
      setIsLoggedIn(!!token);
      try {
        const storedUser = JSON.parse(localStorage.getItem("user") || "null");
        setUser(token ? storedUser : null);
      } catch { setUser(null); }
    };
    window.addEventListener("authChanged", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);
    return () => {
      window.removeEventListener("authChanged", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  useEffect(() => {
    const handleProfileUpdate = () => {
      try {
        const freshUser = JSON.parse(localStorage.getItem("user") || "null");
        if (freshUser) setUser(freshUser);
      } catch {
        // ignore
      }
    };

    window.addEventListener("profileUpdated", handleProfileUpdate);
    return () =>
      window.removeEventListener("profileUpdated", handleProfileUpdate);
  }, []);

  // Ensure we don't accidentally treat the string "null" as a valid URL
  const rawAvatarUrl = user ? getProfileImage(user) : null;
  const avatarUrl =
    rawAvatarUrl && rawAvatarUrl !== "null" ? rawAvatarUrl : null;
  const userName = user?.name || user?.email || "U";

  const finalAvatar =
    avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=2A8BE7&color=fff&bold=true`;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/explore")
      return (
        location.pathname.startsWith("/events") ||
        location.pathname.startsWith("/spaces") ||
        location.pathname === "/explore"
      );
    if (path === "/bookings" && location.pathname.includes("/checkout"))
      return true;
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post("/logout");
    } catch {
      // server-side logout failure is non-fatal; proceed to clear local session
    } finally {
      setAuthToken("");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("authChanged"));
      setIsLoggedIn(false);
      setLoggingOut(false);
      navigate("/login");
    }
  };

  const isDetailsPage =
    location.pathname.startsWith("/events/") ||
    location.pathname.startsWith("/spaces/");

  const navLinks = [
    { label: "Accueil", path: "/" },
    ...(isDetailsPage ? [{ label: "Événements & Espaces", path: "/explore" }] : []),
    { label: "Mes Réservations", path: "/mes-reservations" },
  ];

  return (
    <nav className="w-full bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <img
              src="/images/eventify-logo.svg"
              alt="Eventify"
              className="w-7 h-7 transition-transform duration-300 group-hover:scale-110"
            />
            <span
              className="text-[20px] font-semibold text-gray-900 tracking-[-0.025em]"
              style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif" }}
            >
              Eventify
            </span>
          </Link>

          <div className="hidden md:flex items-center justify-center flex-1 gap-8 px-4 h-full">
            {navLinks.map(({ label, path }) => (
              <Link
                key={path}
                to={path}
                className={`text-[14px] font-medium transition-colors duration-200 relative h-full flex items-center ${isActive(path)
                    ? "text-[#0066CC]"
                    : "text-gray-400 hover:text-gray-700"
                  }`}
              >
                {label}
                {isActive(path) && (
                  <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#0066CC] rounded-t-sm" />
                )}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button className="text-gray-400 hover:text-slate-700 transition-colors duration-200 p-1.5 relative">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {/* Point de notification optionnel si besoin : <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span> */}
            </button>

            {isLoggedIn ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-50 border border-slate-100 transition-all duration-200 overflow-hidden shadow-sm shrink-0"
                >
                  <img
                    src={finalAvatar}
                    alt="Profil"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback if the image URL is broken
                      e.target.onerror = null;
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=2A8BE7&color=fff&bold=true`;
                    }}
                  />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-52 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-200">
                    <Link
                      to="/profile"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full text-left px-4 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                      Mon profil
                    </Link>

                    <div className="h-px bg-slate-100 my-1 mx-3" />

                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        handleLogout();
                      }}
                      disabled={loggingOut}
                      className="w-full text-left px-4 py-2.5 text-[13px] font-medium text-red-500 hover:bg-red-50 flex items-center gap-2.5 transition-colors disabled:opacity-50"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      {loggingOut ? "Déconnexion..." : "Déconnexion"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 text-[13px] font-medium text-[#0088FF] hover:text-[#0066CC] transition-colors duration-200"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                Connexion
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
