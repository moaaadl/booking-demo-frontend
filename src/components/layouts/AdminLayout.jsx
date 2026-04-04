import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  BookOpen, 
  UserCircle, 
  HelpCircle, 
  LogOut, 
  X,
  Menu
} from 'lucide-react';

/**
 * Layout principal pour l'interface admin d'EVENTIFY.
 * 
 * Comprend :
 * - Sidebar avec navigation et logo
 * - Topbar avec recherche, notifications et avatar
 * - Zone de contenu principale
 */
const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // Liste des liens de navigation
  const navLinks = [
    { path: '/admin/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { path: '/admin/events', label: 'Événements', icon: Calendar },
    { path: '/admin/users', label: 'Utilisateurs', icon: Users },
    { path: '/admin/reservations', label: 'Réservations', icon: BookOpen },
    { path: '/admin/profile', label: 'Profil Admin', icon: UserCircle },
  ];

  // Fonction pour vérifier si le lien est actif
  const isActive = (path) => location.pathname === path;

  // Gestion de la déconnexion
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${import.meta.env.VITE_API_URL}/api/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  return (
    <div className="flex h-screen bg-[#FAFAFA] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          flex flex-col
          bg-white border-r border-gray-100 drop-shadow-sm
          transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${isSidebarOpen ? 'w-[260px]' : 'lg:w-[260px]'}
        `}
      >
        {/* Logo */}
        <div className="px-6 py-7 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#0088FF] text-white flex items-center justify-center rounded font-bold">E</div>
            <div className="flex flex-col">
              <span className="text-[18px] font-bold text-slate-900 tracking-tight leading-none">Eventify</span>
              <span className="text-[10px] font-bold text-red-500 tracking-widest mt-1 uppercase">Admin Portal</span>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-slate-800"
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 relative group
                  ${
                    isActive(link.path)
                      ? 'bg-blue-50 text-[#0088FF]'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-slate-800'
                  }
                `}
              >
                {isActive(link.path) && (
                  <div className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-[#0088FF] rounded-r-full" />
                )}
                <Icon size={20} className={isActive(link.path) ? 'text-[#0088FF]' : 'text-gray-400'} />
                <span className="flex-1">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Sidebar */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold text-gray-500 w-full hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut size={20} className="w-4 h-4 text-gray-400" />
            <span className="font-medium">Déconnexion</span>
          </button>

          {/* Avatar Profile (mimicking Organizer style) */}
          <div className="flex items-center gap-3 px-4 py-3 mt-2 bg-gray-50 rounded-xl border border-gray-100/50">
            <div className="w-9 h-9 bg-red-100 border border-red-200 rounded-full flex items-center justify-center text-red-600 text-xs font-bold shrink-0">
              AD
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-[13px] font-bold text-slate-900 truncate">Administrateur</span>
              <span className="text-[11px] text-gray-500 font-medium truncate">admin@eventify.com</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay pour mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile Menu Button (when sidebar is closed) */}
        {!isSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden absolute top-4 left-4 z-50 p-2 bg-white rounded-md shadow-sm text-gray-600 border border-gray-200"
          >
            <Menu size={20} />
          </button>
        )}
        
        {/* Zone de contenu */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#FAFAFA]">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
