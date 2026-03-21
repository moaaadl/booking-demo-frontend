import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '@/lib/api';

const sidebarLinks = [
  {
    label: 'Dashboard',
    path: '/organisateur',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
  },
  {
    label: 'My Events',
    path: '/organisateur/events',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
      </svg>
    ),
  },
  {
    label: 'Participants',
    path: '/organisateur/participants',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
  },
  {
    label: 'Create Event',
    path: '/organisateur/create',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
      </svg>
    ),
  },
  {
    label: 'Profile',
    path: '/organisateur/profil',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
];

const OrganizerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post('/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setLoggingOut(false);
      navigate('/login');
    }
  };

  return (
    <div className="flex h-screen bg-[#FAFAFA] overflow-hidden">
      <aside className="w-[240px] bg-white border-r border-gray-100 flex flex-col shrink-0">
        <div className="px-5 py-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">
            E
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 leading-tight">Eventify</div>
            <div className="text-[11px] text-gray-400">Organizer</div>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-0.5">
          {sidebarLinks.map(({ label, path, icon }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                isActive(path)
                  ? 'bg-[#0088FF] text-white'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-slate-700'
              }`}
            >
              <span className={isActive(path) ? 'text-white' : 'text-gray-400'}>{icon}</span>
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-150 w-full disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {loggingOut ? 'Déconnexion...' : 'Déconnexion'}
          </button>
        </div>

        <div className="px-5 py-4 text-[11px] text-gray-300">
          © 2026 Eventify
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8 lg:p-10">
        <div className="max-w-6xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tableau de bord</h1>
            <p className="text-sm text-gray-400 mt-1">Voici ce qui se passe avec vos événements.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Événements', value: '24', change: '+3 ce mois', color: '#0088FF', bgColor: '#EFF6FF', icon: '📅', up: true },
              { label: 'Réservations', value: '1,247', change: '+12% vs mois dernier', color: '#F97316', bgColor: '#FFF7ED', icon: '🎫', up: true },
              { label: 'Revenus', value: '832 450 MAD', change: '+8.4% ce mois', color: '#10B981', bgColor: '#ECFDF5', icon: '💰', up: true },
              { label: 'Actifs', value: '8', change: '-1 cette semaine', color: '#8B5CF6', bgColor: '#F5F3FF', icon: '⚡', up: false },
            ].map(({ label, value, change, bgColor, icon, up }) => (
              <div key={label} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg mb-3" style={{ backgroundColor: bgColor }}>
                  {icon}
                </div>
                <div className="text-2xl font-bold text-slate-900 tracking-tight">{value}</div>
                <div className="text-xs text-gray-400 mt-0.5">{label}</div>
                <div className={`text-[11px] font-medium mt-2 ${up ? 'text-emerald-500' : 'text-red-500'}`}>
                  {up ? '↑' : '↓'} {change}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">Réservations</h3>
              <p className="text-xs text-gray-400">6 derniers mois</p>
            </div>
            <div className="h-48 flex items-end justify-between gap-3 px-4">
              {[
                { month: 'Jan', height: '20%' },
                { month: 'Fév', height: '50%' },
                { month: 'Mar', height: '70%' },
                { month: 'Avr', height: '40%' },
                { month: 'Mai', height: '60%' },
                { month: 'Jun', height: '85%' },
              ].map(({ month, height }) => (
                <div key={month} className="flex flex-col items-center gap-2 flex-1">
                  <div className="w-full bg-emerald-50 rounded-t-md transition-all duration-300 hover:bg-emerald-100" style={{ height }}></div>
                  <span className="text-[11px] text-gray-400">{month}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900">Événements récents</h3>
                <span className="text-xs font-medium text-[#0088FF] cursor-pointer hover:underline">Voir tout →</span>
              </div>
              <div className="space-y-3">
                {[
                  { name: 'Festival de Musique d\'Été', date: '15 Mars 2026', amount: '21 805 MAD', status: 'Active', statusColor: '#10B981' },
                  { name: 'Conférence Innovation Tech', date: '20 Mars 2026', amount: '26 820 MAD', status: 'Active', statusColor: '#10B981' },
                ].map(({ name, date, amount, status, statusColor }) => (
                  <div key={name} className="flex items-center justify-between py-2">
                    <div>
                      <div className="text-sm font-medium text-slate-800">{name}</div>
                      <div className="text-[11px] text-gray-400">{date}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-slate-700">{amount}</span>
                      <span className="text-[11px] font-medium flex items-center gap-1" style={{ color: statusColor }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }}></span>
                        {status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h3 className="text-sm font-bold text-slate-900 mb-4">Activité récente</h3>
              <div className="space-y-4">
                {[
                  { text: 'Sarah Johnson a réservé 4 billets pour Festival de Musique d\'Été', time: 'Il y a 5 min', color: '#10B981' },
                  { text: 'Paiement de 356 MAD reçu via PayPal', time: 'Il y a 18 min', color: '#0088FF' },
                  { text: 'Michael Brown a annulé sa réservation', time: 'Il y a 1h', color: '#F59E0B' },
                ].map(({ text, time, color }, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: color }}></span>
                    <div>
                      <div className="text-sm text-slate-700">{text}</div>
                      <div className="text-[11px] text-gray-400">{time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrganizerDashboard;
