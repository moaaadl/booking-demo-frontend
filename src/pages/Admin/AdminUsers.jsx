import { useEffect, useState, useCallback } from 'react';
import {
  Users, Eye, CircleSlash, LockOpen, Loader2,
  Search, ChevronLeft, ChevronRight,
  TrendingUp, UserCheck, Briefcase, ShieldOff
} from 'lucide-react';
import api from '@/lib/api';

/**
 * Page de gestion des utilisateurs pour l'admin.
 * KPI cards + tabs (Tous / Clients / Organisateurs / Suspendus)
 * Table : avatar + nom + email, rôle, inscrit le, réservations, statut, actions
 */
const AdminUsers = () => {
  const [users, setUsers]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tabFilter, setTabFilter]   = useState('');      // '' | 'clients' | 'organisateurs' | 'suspendus'
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats]           = useState({ total: 0, clients: 0, organisateurs: 0, suspendus: 0 });
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: currentPage };
      if (searchTerm) params.search = searchTerm;

      // Map tab to API params
      if (tabFilter === 'clients')       { params.role   = 'clients'; }
      else if (tabFilter === 'organisateurs') { params.role = 'organisateurs'; }
      else if (tabFilter === 'suspendus') { params.status = 'suspended'; }

      const res    = await api.get('/admin/users', { params });
      const result = res.data;

      setUsers(result.data?.data || result.data || []);
      if (result.meta) {
        setPagination({
          current_page: result.meta.current_page,
          last_page:    result.meta.last_page,
          total:        result.meta.total,
        });
        if (result.meta.stats) setStats(result.meta.stats);
      }
    } catch (err) {
      console.error('Erreur chargement utilisateurs:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, tabFilter, searchTerm]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSuspend = async (userId) => {
    setActionLoading(userId);
    try {
      await api.put(`/admin/users/${userId}/suspend`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnsuspend = async (userId) => {
    setActionLoading(userId);
    try {
      await api.put(`/admin/users/${userId}/unsuspend`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getRoleBadge = (role) => {
    const cfg = {
      client:       { label: 'CLIENT',       className: 'bg-blue-100 text-blue-700 border-blue-200' },
      organisateur: { label: 'ORGANISATEUR', className: 'bg-purple-100 text-purple-700 border-purple-200' },
      admin:        { label: 'ADMIN',        className: 'bg-slate-100 text-slate-700 border-slate-200' },
    };
    const c = cfg[role] || { label: role?.toUpperCase(), className: 'bg-gray-100 text-gray-700 border-gray-200' };
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider border ${c.className}`}>
        {c.label}
      </span>
    );
  };

  const tabs = [
    { id: '',               label: 'Tous',          count: stats.total,        icon: <Users size={13} /> },
    { id: 'clients',        label: 'Clients',       count: stats.clients,      icon: <UserCheck size={13} /> },
    { id: 'organisateurs',  label: 'Organisateurs', count: stats.organisateurs,icon: <Briefcase size={13} /> },
    { id: 'suspendus',      label: 'Suspendus',     count: stats.suspendus,    icon: <ShieldOff size={13} />, danger: true },
  ];

  // Avatar color deterministic per user
  const avatarColors = [
    'from-blue-500 to-indigo-600',
    'from-purple-500 to-pink-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-red-600',
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 flex-1 min-w-0">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Utilisateurs</h1>
        <p className="text-sm text-slate-500 mt-1">Gérer et modérer les membres de la plateforme.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <span className="text-sm font-medium text-slate-500">Total inscrits</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{stats.total.toLocaleString('fr-FR')}</span>
            <span className="inline-flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              <TrendingUp size={11} className="mr-0.5" />+12%
            </span>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <span className="text-sm font-medium text-slate-500">Clients</span>
          <div className="mt-2">
            <span className="text-3xl font-bold text-slate-900">{stats.clients.toLocaleString('fr-FR')}</span>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <span className="text-sm font-medium text-slate-500">Organisateurs</span>
          <div className="mt-2">
            <span className="text-3xl font-bold text-slate-900">{stats.organisateurs.toLocaleString('fr-FR')}</span>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-red-200 bg-red-50/30 p-5">
          <span className="text-sm font-medium text-red-800">Suspendus</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-red-900">{stats.suspendus}</span>
            {stats.suspendus > 0 && (
              <span className="inline-flex items-center text-xs font-medium text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                <ShieldOff size={11} className="mr-0.5" />Actif
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
        {/* Tabs + Search */}
        <div className="flex flex-col border-b border-slate-200">
          <div className="flex overflow-x-auto hide-scrollbar px-6 pt-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setTabFilter(tab.id); setCurrentPage(1); }}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  tabFilter === tab.id
                    ? tab.danger ? 'border-red-500 text-red-600' : 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                {tab.icon}
                {tab.label}
                <span className={`px-2 py-0.5 rounded-full text-xs ${
                  tabFilter === tab.id
                    ? tab.danger ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="p-4 bg-slate-50/50">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
              <input
                type="text"
                placeholder="Rechercher par nom ou email..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Utilisateur</th>
                <th className="px-6 py-4 font-medium">Rôle</th>
                <th className="px-6 py-4 font-medium">Inscrit le</th>
                <th className="px-6 py-4 font-medium">Réservations</th>
                <th className="px-6 py-4 font-medium">Statut</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <Loader2 className="animate-spin text-blue-600 mx-auto" size={32} />
                    <p className="mt-4 text-slate-500">Chargement...</p>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <Users className="text-slate-300 mx-auto mb-3" size={48} />
                    <p className="text-slate-500">Aucun utilisateur trouvé.</p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors group">
                    {/* Avatar + Nom + Email */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 bg-gradient-to-br ${avatarColors[user.id % avatarColors.length]} rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                          {user.avatar
                            ? <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                            : getInitials(user.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate max-w-[180px]">{user.name}</div>
                          <div className="text-xs text-slate-500 truncate max-w-[180px]">{user.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">{getRoleBadge(user.role)}</td>

                    <td className="px-6 py-4 text-slate-600 text-sm">{user.inscrit_le || '—'}</td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                        {user.reservation_count ?? 0}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {user.is_suspended ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                          Suspendu
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Actif
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        {actionLoading === user.id ? (
                          <Loader2 size={18} className="animate-spin text-slate-400" />
                        ) : (
                          <>
                            <button
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Voir le profil"
                            >
                              <Eye size={17} />
                            </button>
                            {user.is_suspended ? (
                              <button
                                onClick={() => handleUnsuspend(user.id)}
                                className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                title="Lever la suspension"
                              >
                                <LockOpen size={17} />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleSuspend(user.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Suspendre l'utilisateur"
                              >
                                <CircleSlash size={17} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50 rounded-b-xl">
            <span className="text-sm text-slate-500">
              <span className="font-medium text-slate-900">{pagination.total}</span> utilisateurs
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 text-slate-500 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg disabled:opacity-50 transition-all"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="flex items-center px-2">
                <span className="text-sm font-medium text-slate-900">{pagination.current_page}</span>
                <span className="text-sm text-slate-500 mx-1">/</span>
                <span className="text-sm text-slate-500">{pagination.last_page}</span>
              </div>
              <button
                onClick={() => setCurrentPage((p) => Math.min(pagination.last_page, p + 1))}
                disabled={currentPage === pagination.last_page}
                className="p-2 text-slate-500 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg disabled:opacity-50 transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;

