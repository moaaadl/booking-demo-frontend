import React, { useState, useEffect } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, Users, PlusCircle, User, LogOut, CreditCard, Bell, ScanLine, Building2 } from 'lucide-react';
import api, { setAuthToken } from '@/lib/api';

const sidebarLinks = [
  { label: 'Tableau de bord', path: '/organisateur', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Mes Événements', path: '/organisateur/events', icon: <CalendarDays className="w-4 h-4" /> },
  { label: 'Mes Espaces', path: '/organisateur/spaces', icon: <Building2 className="w-4 h-4" /> },
  { label: 'Participants', path: '/organisateur/participants', icon: <Users className="w-4 h-4" /> },
  { label: 'Paiements', path: '/organisateur/paiements', icon: <CreditCard className="w-4 h-4" /> },
  { label: 'Notifications', path: '/organisateur/notifications', icon: <Bell className="w-4 h-4" />, badge: true },
  { label: 'Check-in', path: '/organisateur/check-in', icon: <ScanLine className="w-4 h-4" /> },
  { label: 'Créer un Événement', path: '/organisateur/create', icon: <PlusCircle className="w-4 h-4" /> },
  { label: 'Créer un Espace', path: '/organisateur/create-space', icon: <PlusCircle className="w-4 h-4" /> },
  { label: 'Mon Profil', path: '/organisateur/profil', icon: <User className="w-4 h-4" /> },
];

const OrganizerLayout = ({ children }) => {
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/organizer/notifications/unread-count');
      setUnreadCount(res.data.unread_count ?? 0);
    } catch {
      // silent — user may not be an organizer yet
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000);
    const onUpdate = () => fetchUnreadCount();
    window.addEventListener('notificationsUpdated', onUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('notificationsUpdated', onUpdate);
    };
  }, []);

  const getUserData = () => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  };

  const [user, setUser] = useState(getUserData());

  useEffect(() => {
    const handleAuthChange = () => setUser(getUserData());
    window.addEventListener("authChanged", handleAuthChange);
    return () => window.removeEventListener("authChanged", handleAuthChange);
  }, []);

  const getInitials = (name) => {
    if (!name) return 'EO';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const userName = user?.name || 'Event Organizer';
  const userInitials = getInitials(user?.name);

  const isActive = (path) => {
    if (path === '/organisateur') {
      return location.pathname === '/organisateur' || location.pathname === '/organisateur/';
    }
    // Prevent 'Créer un Événement' from matching 'Créer un Espace'
    if (path === '/organisateur/create') {
      return location.pathname === '/organisateur/create' || location.pathname === '/organisateur/create/';
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post('/logout');
    } catch {
      // server-side logout failure is non-fatal
    } finally {
      // Clear all possible tokens and user data
      setAuthToken(""); 
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('eventefy_token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('accessToken');
      
      window.dispatchEvent(new Event("authChanged"));
      setLoggingOut(false);
      
      // Force an absolute navigation to the login page
      window.location.href = '/login'; 
    }
  };

  return (
    <div className="flex h-screen bg-[#FAFAFA] overflow-hidden font-sans">
      <aside className="w-[260px] bg-white border-r border-gray-100 flex flex-col shrink-0 drop-shadow-sm z-10">
        {/* Top: Logo + Label */}
        <div className="px-6 py-7 flex items-center gap-3">
          <img src="/images/eventify-logo.svg" alt="Eventify Logo" className="w-8 h-8" />
          <div className="flex flex-col">
            <span className="text-[18px] font-bold text-slate-900 tracking-tight leading-none">Eventify</span>
            <span className="text-[10px] font-bold text-[#0088FF] tracking-widest mt-1 uppercase">Organizer Portal</span>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {sidebarLinks.map(({ label, path, icon, badge }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 relative group ${
                isActive(path)
                  ? 'bg-blue-50 text-[#0088FF]'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-slate-800'
              }`}
            >
              {isActive(path) && (
                <div className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-[#0088FF] rounded-r-full" />
              )}
              <span className={isActive(path) ? 'text-[#0088FF]' : 'text-gray-400'}>{icon}</span>
              <span className="flex-1">{label}</span>
              {badge && unreadCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold text-gray-500 w-full hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
          >
            <LogOut className="w-4 h-4 text-gray-400" />
            {loggingOut ? 'Déconnexion...' : 'Déconnexion'}
          </button>

          {/* Avatar Profile */}
          <div className="flex items-center gap-3 px-4 py-3 mt-2 bg-gray-50 rounded-xl border border-gray-100/50">
            <div className="w-9 h-9 bg-[#0088FF]/10 border border-[#0088FF]/20 rounded-full flex items-center justify-center text-[#0088FF] text-xs font-bold shrink-0">
              {userInitials}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-[13px] font-bold text-slate-900 truncate">{userName}</span>
              <span className="text-[11px] text-gray-500 font-medium truncate">{user?.email || 'Organizer Portal'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative">
        {children || <Outlet />}
      </main>
    </div>
  );
};

export default OrganizerLayout;
