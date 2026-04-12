import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Ticket,
  UserCircle,
  HelpCircle,
  LogOut,
  Search,
  Bell,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import api from '@/lib/api';

/**
 * Layout principal de l'espace administrateur.
 * Contient la sidebar gauche et la barre supérieure (topbar).
 */
const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  // Récupérer les infos de l'utilisateur connecté depuis le localStorage
  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  // Mettre à jour les infos utilisateur si le localStorage change
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        setAdminUser(JSON.parse(localStorage.getItem('user') || 'null'));
      } catch {
        setAdminUser(null);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  /**
   * Liens de navigation de la sidebar.
   * Les paths correspondent exactement aux routes définies dans App.jsx.
   */
  const menuItems = [
    { icon: LayoutDashboard, label: 'Tableau de bord', path: '/admin/dashboard' },
    { icon: Calendar, label: 'Événements', path: '/admin/events' },
    { icon: Users, label: 'Utilisateurs', path: '/admin/users' },
    { icon: Ticket, label: 'Réservations', path: '/admin/bookings' },
    { icon: UserCircle, label: 'Profil Admin', path: '/admin/profile' },
  ];

  /**
   * Déconnexion : appelle le endpoint Laravel Sanctum puis efface le localStorage.
   */
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post('/logout');
    } catch {
      // L'échec côté serveur n'est pas bloquant
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('eventefy_token');
      localStorage.removeItem('user');
      setLoggingOut(false);
      navigate('/login');
    }
  };

  /**
   * Recherche globale (barre supérieure).
   */
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/admin/events?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  /**
   * Initiales de l'utilisateur pour l'avatar.
   */
  const getInitials = () => {
    if (!adminUser?.name) return 'A';
    return adminUser.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* ========== SIDEBAR GAUCHE ========== */}
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-0'
        } bg-white border-r border-gray-200 transition-all duration-300 overflow-hidden flex flex-col shrink-0`}
      >
        {/* Logo EVENTIFY + badge ADMIN */}
        <div className="p-6 border-b border-gray-200">
          <Link to="/admin/dashboard" className="flex items-center gap-3 group">
            <div className="w-8 h-8 bg-[#0088FF] rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0">
              E
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 leading-tight group-hover:text-[#0088FF] transition-colors">
                EVENTIFY
              </div>
              <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-semibold rounded-full mt-0.5">
                ADMIN
              </span>
            </div>
          </Link>
        </div>

        {/* Liens de navigation */}
        <nav className="flex-1 p-4 space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[#0088FF] text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-slate-700'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-white' : 'text-gray-400'} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bas de la sidebar : Aide + Déconnexion */}
        <div className="p-4 border-t border-gray-100 space-y-0.5">
          <Link
            to="/admin/help"
            className="flex items-center gap-3 px-3 py-2.5 text-[13px] font-medium text-gray-500 hover:bg-gray-50 hover:text-slate-700 rounded-lg transition-all duration-150"
          >
            <HelpCircle size={18} className="text-gray-400" />
            <span>Aide</span>
          </Link>

          {/* Bouton Déconnexion EN ROUGE */}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-[13px] font-medium text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-150 disabled:opacity-50"
          >
            <LogOut size={18} />
            <span>{loggingOut ? 'Déconnexion...' : 'Déconnexion'}</span>
          </button>
        </div>

        <div className="px-5 py-3 text-[11px] text-gray-300">© 2026 Eventify</div>
      </aside>

      {/* ========== CONTENU PRINCIPAL ========== */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* ========== BARRE SUPÉRIEURE (TOPBAR) ========== */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 shrink-0">
          <div className="flex items-center justify-between">
            {/* Partie gauche : toggle sidebar + recherche */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                aria-label={isSidebarOpen ? 'Fermer la sidebar' : 'Ouvrir la sidebar'}
              >
                {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              {/* Champ de recherche connecté */}
              <form onSubmit={handleSearch} className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="pl-10 pr-4 py-2 w-64 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                />
              </form>
            </div>

            {/* Partie droite : notifications + paramètres + avatar */}
            <div className="flex items-center gap-3">
              {/* Icône cloche — affiche les notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={20} className="text-gray-600" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                {/* Panneau de notifications */}
                {showNotifications && (
                  <div className="absolute right-0 top-12 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                    <div className="p-4 border-b border-gray-100">
                      <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
                    </div>
                    <div className="p-4 text-sm text-gray-500 text-center py-8">
                      Aucune nouvelle notification
                    </div>
                  </div>
                )}
              </div>

              {/* Icône engrenage — redirige vers les paramètres (profil admin) */}
              <Link
                to="/admin/profile"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Paramètres"
              >
                <Settings size={20} className="text-gray-600" />
              </Link>

              {/* Avatar admin — affiche les infos de l'utilisateur connecté */}
              <Link
                to="/admin/profile"
                className="flex items-center gap-2 px-2 py-1 hover:bg-gray-50 rounded-lg transition-colors"
                title={adminUser?.email || 'Admin'}
              >
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0">
                  {getInitials()}
                </div>
                {adminUser?.name && (
                  <div className="hidden md:block text-left">
                    <div className="text-xs font-semibold text-slate-800 leading-tight">
                      {adminUser.name}
                    </div>
                    <div className="text-[10px] text-gray-400 leading-tight capitalize">
                      {adminUser.role || 'Admin'}
                    </div>
                  </div>
                )}
              </Link>
            </div>
          </div>
        </header>

        {/* Contenu de la page (injecté par les routes enfants) */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
