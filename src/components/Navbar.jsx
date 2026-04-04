import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api, { setAuthToken, getAuthToken } from "@/lib/api";
import { getProfileImage, getMyProfile } from "@/services/profileService";

const NOTIF_ICONS = {
  reservation_confirmed: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5"/>
    </svg>
  ),
  ticket_sold: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0088FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z"/>
    </svg>
  ),
  default: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
};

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
  const notifRef = useRef(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);

  // Animation States
  const [plusOneKey, setPlusOneKey] = useState(null);
  const [notifToast, setNotifToast] = useState(null);

  const fetchUnread = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const res = await api.get('/user/notifications/unread-count');
      setUnreadCount(res.data.unread_count ?? 0);
    } catch { /* silent */ }
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!getAuthToken()) return;
    setNotifLoading(true);
    try {
      const res = await api.get('/user/notifications');
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unread_count ?? 0);
    } catch { /* silent */ } finally {
      setNotifLoading(false);
    }
  }, []);

  // Poll unread count every 60s
  useEffect(() => {
    fetchUnread();
    
    // Set up WebSocket listener
    let channel = null;
    const token = getAuthToken();
    if (token && user?.id) {
      try {
        const echo = getEcho();
        channel = echo.private(`user.${user.id}`)
          .listen('NewNotification', (e) => {
            // Update unread count
            setUnreadCount(prev => prev + 1);
            
            // Trigger beautiful animations & toast
            setPlusOneKey(Date.now());
            setNotifToast(e.notification);
            
            setTimeout(() => setPlusOneKey(null), 1500);
            setTimeout(() => setNotifToast(null), 6000); // 6s duration

            if (notifOpen) {
              fetchNotifications();
            } else {
              setNotifications(prev => [e.notification, ...prev]);
            }
          });
      } catch (err) {
        console.error("Echo connection failed", err);
      }
    }

    return () => {
      if (channel && user?.id) {
        getEcho().leave(`user.${user.id}`);
      }
    };
  }, [fetchUnread, user?.id, notifOpen]);

  // Open panel → load notifications
  useEffect(() => {
    if (notifOpen) fetchNotifications();
  }, [notifOpen, fetchNotifications]);

  // Close notif panel on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/user/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, lu: true } : n));
      setUnreadCount(c => Math.max(0, c - 1));
    } catch { /* silent */ }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/user/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, lu: true })));
      setUnreadCount(0);
    } catch { /* silent */ }
  };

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

  const isOnEventDetails = /^\/events\/\d+/.test(location.pathname);
  const isOnSpaceDetails = /^\/spaces\/\d+/.test(location.pathname);

  const navLinks = [
    { label: "Accueil", path: "/" },
    ...(isOnEventDetails ? [{ label: "Événements", path: null }] : []),
    ...(isOnSpaceDetails ? [{ label: "Espaces", path: null }] : []),
    { label: "Réservations", path: "/mes-reservations" },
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
            {navLinks.map(({ label, path }) =>
              path === null ? (
                <span key={label} className="text-[14px] font-medium text-[#0066CC]">
                  {label}
                </span>
              ) : (
                <Link
                  key={path}
                  to={path}
                  className={`text-[14px] font-medium transition-colors duration-200 relative h-full flex items-center ${
                    isActive(path) ? "text-[#0066CC]" : "text-gray-400 hover:text-gray-700"
                  }`}
                >
                  {label}
                  {isActive(path) && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#0066CC] rounded-t-sm" />
                  )}
                </Link>
              )
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Notification bell */}
            {isLoggedIn && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotifOpen(o => !o)}
                  className={`text-gray-400 hover:text-slate-700 transition-colors duration-200 p-1.5 relative ${plusOneKey ? 'anim-bell' : ''}`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center leading-none">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
                {plusOneKey && (
                  <span key={plusOneKey} className="absolute -top-4 right-0 text-[#10B981] font-black text-[14px] pointer-events-none drop-shadow-sm anim-plus-one z-50">
                    +1
                  </span>
                )}

                {/* Dropdown panel */}
                <div className={`absolute right-0 top-full mt-3 w-80 bg-white rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.14)] border border-gray-100 z-50 overflow-hidden transition-all duration-200 origin-top-right ${notifOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                  {/* Header */}
                  <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
                    <span className="text-[13px] font-bold text-slate-900">Notifications</span>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} className="text-[11px] font-semibold text-[#0088FF] hover:text-blue-700 transition-colors">
                        Tout marquer lu
                      </button>
                    )}
                  </div>

                  {/* List */}
                  <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                    {notifLoading ? (
                      [1,2,3].map(i => (
                        <div key={i} className="flex gap-3 px-4 py-3.5 animate-pulse">
                          <div className="w-7 h-7 rounded-lg bg-gray-100 shrink-0" />
                          <div className="flex-1 space-y-1.5 pt-0.5">
                            <div className="h-3 bg-gray-100 rounded w-3/4" />
                            <div className="h-2.5 bg-gray-50 rounded w-full" />
                          </div>
                        </div>
                      ))
                    ) : notifications.length === 0 ? (
                      <div className="py-10 text-center">
                        <svg className="w-8 h-8 text-gray-200 mx-auto mb-2" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                        </svg>
                        <p className="text-xs text-gray-400 font-medium">Aucune notification</p>
                      </div>
                    ) : notifications.map(n => (
                      <div
                        key={n.id}
                        className={`flex gap-3 px-4 py-3.5 transition-colors ${!n.lu ? 'bg-blue-50/40' : 'hover:bg-gray-50/60'}`}
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${!n.lu ? 'bg-blue-100' : 'bg-gray-100'}`}>
                          {NOTIF_ICONS[n.type] ?? NOTIF_ICONS.default}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[12px] leading-snug ${!n.lu ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                            {n.titre}
                            {!n.lu && <span className="inline-block w-1.5 h-1.5 bg-[#0088FF] rounded-full ml-1.5 mb-0.5 align-middle" />}
                          </p>
                          <p className="text-[11px] text-gray-400 font-medium mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[10px] text-gray-400">{n.created_at}</span>
                            {!n.lu && (
                              <button onClick={() => handleMarkRead(n.id)} className="text-[10px] font-semibold text-[#0088FF] hover:text-blue-700">
                                Marquer lu
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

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

      {/* Global Custom CSS for Notif Animations */}
      <style>{`
        @keyframes bellShake {
          0%, 100% { transform: rotate(0); }
          20%, 60% { transform: rotate(20deg); }
          40%, 80% { transform: rotate(-20deg); }
        }
        @keyframes floatUpFade {
          0% { opacity: 0; transform: translateY(5px) scale(0.8); }
          20% { opacity: 1; transform: translateY(0) scale(1.2); }
          100% { opacity: 0; transform: translateY(-25px) scale(1); }
        }
        .anim-bell {
          animation: bellShake 0.6s ease-in-out;
          transform-origin: top center;
        }
        .anim-plus-one {
          animation: floatUpFade 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* WebSocket Real-time Toast */}
      {notifToast && (
        <div 
          className="fixed right-7 top-24 w-[340px] bg-white rounded-2xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.15)] border border-gray-100 p-4 z-[9999] flex gap-3 items-start"
          style={{ animation: "slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1)" }}
        >
          <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
            {NOTIF_ICONS[notifToast.type] ?? NOTIF_ICONS.default}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold text-slate-900 mb-1 leading-snug">{notifToast.titre}</p>
            <p className="text-[12px] text-gray-500 leading-relaxed line-clamp-2">{notifToast.message}</p>
          </div>
          <button 
            onClick={() => setNotifToast(null)} 
            className="text-gray-300 hover:text-gray-500 shrink-0 p-1"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
