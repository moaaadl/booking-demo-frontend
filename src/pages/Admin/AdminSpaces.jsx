import { useEffect, useState, useCallback } from 'react';
import {
  Building2, Eye, CircleSlash, Loader2,
  Search, ChevronLeft, ChevronRight, TrendingUp, Wrench,
  Image as ImageIcon, ShieldAlert, ArrowUpRight, MapPin,
  CheckCircle2, Users,
} from 'lucide-react';
import api, { resolveStorageUrl } from '@/lib/api';

/**
 * Page de gestion des espaces pour l'admin.
 * Miroir de AdminEvents — même structure, même style.
 */
const AdminSpaces = () => {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    disponibles: 0,
    occupes: 0,
    maintenance: 0,
    total_revenus: 0,
  });
  const [types, setTypes] = useState([]);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchSpaces = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: currentPage };
      if (searchTerm)   params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      if (typeFilter)   params.type   = typeFilter;

      const response = await api.get('/admin/spaces', { params });
      const result = response.data;

      // Support both data.data array and flat data array
      const items = result.data?.data ?? result.data ?? [];
      setSpaces(items);

      if (result.meta) {
        setPagination({
          current_page: result.meta.current_page,
          last_page:    result.meta.last_page,
          total:        result.meta.total,
        });
        if (result.meta.stats) setStats(result.meta.stats);
        if (result.meta.types) setTypes(result.meta.types);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des espaces:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, typeFilter, searchTerm]);

  useEffect(() => {
    fetchSpaces();
  }, [fetchSpaces]);

  const handleUpdateStatus = async (spaceId, newStatus) => {
    setActionLoading(spaceId);
    try {
      await api.patch(`/admin/spaces/${spaceId}/status`, { statut: newStatus });
      fetchSpaces();
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (spaceId) => {
    if (!window.confirm('Supprimer cet espace ? Cette action est irréversible.')) return;
    setActionLoading(spaceId);
    try {
      await api.delete(`/admin/spaces/${spaceId}`);
      fetchSpaces();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const tabs = [
    { id: '',            label: 'Tous',        count: stats.total },
    { id: 'disponible',  label: 'Disponibles', count: stats.disponibles },
    { id: 'occupe',      label: 'Occupés',     count: stats.occupes },
    { id: 'maintenance', label: 'Maintenance', count: stats.maintenance },
  ];

  const getStatusBadge = (statut) => {
    const config = {
      disponible:  { label: 'Disponible',  className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      occupe:      { label: 'Occupé',      className: 'bg-blue-100 text-blue-700 border-blue-200' },
      maintenance: { label: 'Maintenance', className: 'bg-amber-100 text-amber-700 border-amber-200' },
    };
    const c = config[statut] || { label: statut, className: 'bg-gray-100 text-gray-700 border-gray-200' };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${c.className}`}>
        {c.label}
      </span>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 flex-1 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Espaces</h1>
          <p className="text-sm text-slate-500 mt-1">Gérer et modérer les espaces de la plateforme.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-500">Total Espaces</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{stats.total}</span>
              <span className="text-sm text-slate-500">(global)</span>
            </div>
          </div>
        </div>

        {/* Disponibles */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-500">Disponibles</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{stats.disponibles}</span>
              <span className="inline-flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <CheckCircle2 size={12} className="mr-1" />Actif
              </span>
            </div>
          </div>
        </div>

        {/* Occupés */}
        <div className="bg-white rounded-xl shadow-sm border border-blue-200 bg-blue-50/30 p-5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-blue-800">Occupés</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-blue-900">{stats.occupes}</span>
              <span className="inline-flex items-center text-xs font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                <Users size={12} className="mr-1" />En cours
              </span>
            </div>
          </div>
        </div>

        {/* Maintenance */}
        <div className="bg-white rounded-xl shadow-sm border border-amber-200 bg-amber-50/30 p-5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-amber-800">Maintenance</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-amber-900">{stats.maintenance}</span>
              <span className="inline-flex items-center text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                <Wrench size={12} className="mr-1" />En attente
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Table card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
        {/* Tabs & Filters */}
        <div className="flex flex-col border-b border-slate-200">
          <div className="flex overflow-x-auto hide-scrollbar px-6 pt-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setStatusFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  statusFilter === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                {tab.label}
                <span className={`px-2 py-0.5 rounded-full text-xs ${
                  statusFilter === tab.id ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 relative top-[-1px]'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="p-4 flex flex-col sm:flex-row gap-3 bg-slate-50/50">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Rechercher par nom, ville..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>
            <div className="sm:w-64">
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 pr-8 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              >
                <option value="">Tous les types</option>
                {types.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Espace</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Localisation</th>
                <th className="px-6 py-4 font-medium">Capacité</th>
                <th className="px-6 py-4 font-medium">Réservations</th>
                <th className="px-6 py-4 font-medium">Revenus</th>
                <th className="px-6 py-4 font-medium">Statut</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-20 text-center">
                    <Loader2 className="animate-spin text-blue-600 mx-auto" size={32} />
                    <p className="mt-4 text-slate-500">Chargement des espaces...</p>
                  </td>
                </tr>
              ) : spaces.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-20 text-center">
                    <Building2 className="text-slate-300 mx-auto mb-3" size={48} />
                    <p className="text-slate-500 text-base">Aucun espace trouvé.</p>
                  </td>
                </tr>
              ) : (
                spaces.map((space) => {
                  const revenus = Number(space.revenue ?? 0).toLocaleString('fr-FR', {
                    style: 'currency',
                    currency: 'MAD',
                  });

                  return (
                    <tr key={space.id} className="hover:bg-slate-50/80 transition-colors group">
                      {/* Espace */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-16 bg-slate-100 rounded-md overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                            {space.thumbnail ? (
                              <img
                                src={resolveStorageUrl(space.thumbnail)}
                                alt={space.title}
                                className="h-full w-full object-cover"
                                onError={(e) => { e.target.style.display = 'none'; }}
                              />
                            ) : (
                              <ImageIcon size={20} className="text-slate-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900 truncate max-w-[180px]" title={space.title}>
                              {space.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 truncate max-w-[180px]">
                              Par {space.organizer_name}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Type */}
                      <td className="px-6 py-4 text-slate-600">{space.type || '—'}</td>

                      {/* Localisation */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-slate-900">
                          <MapPin size={13} className="text-slate-400 shrink-0" />
                          <span className="truncate max-w-[120px]">{space.city || '—'}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate max-w-[140px]">
                          {space.adresse || ''}
                        </div>
                      </td>

                      {/* Capacité */}
                      <td className="px-6 py-4 text-slate-700">
                        {space.capacite ? (
                          <div className="flex items-center gap-1">
                            <Users size={13} className="text-slate-400" />
                            {space.capacite} pers.
                          </div>
                        ) : '—'}
                      </td>

                      {/* Réservations */}
                      <td className="px-6 py-4 text-slate-700">
                        <span className="font-medium">{space.bookings_count ?? 0}</span>
                        <span className="text-slate-400 text-xs ml-1">rés.</span>
                      </td>

                      {/* Revenus */}
                      <td className="px-6 py-4 font-medium text-slate-900">{revenus}</td>

                      {/* Statut */}
                      <td className="px-6 py-4">{getStatusBadge(space.statut)}</td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {actionLoading === space.id ? (
                            <Loader2 size={18} className="animate-spin text-slate-400" />
                          ) : (
                            <>
                              {/* Toggle disponible ↔ maintenance */}
                              {space.statut === 'disponible' ? (
                                <button
                                  onClick={() => handleUpdateStatus(space.id, 'maintenance')}
                                  className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                  title="Mettre en maintenance"
                                >
                                  <Wrench size={18} />
                                </button>
                              ) : space.statut === 'maintenance' ? (
                                <button
                                  onClick={() => handleUpdateStatus(space.id, 'disponible')}
                                  className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                  title="Remettre disponible"
                                >
                                  <CheckCircle2 size={18} />
                                </button>
                              ) : null}

                              {/* Bloquer */}
                              {space.statut !== 'occupe' && (
                                <button
                                  onClick={() => handleUpdateStatus(space.id, 'occupe')}
                                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Marquer comme occupé"
                                >
                                  <CircleSlash size={18} />
                                </button>
                              )}

                              {/* Supprimer */}
                              <button
                                onClick={() => handleDelete(space.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Supprimer l'espace"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                  <path d="M10 11v6M14 11v6" />
                                  <path d="M9 6V4h6v2" />
                                </svg>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50 rounded-b-xl">
            <span className="text-sm text-slate-500">
              Affichage{' '}
              <span className="font-medium text-slate-900">
                {(pagination.current_page - 1) * 15 + Math.min(1, pagination.total)}
              </span>{' '}
              à{' '}
              <span className="font-medium text-slate-900">
                {Math.min(pagination.current_page * 15, pagination.total)}
              </span>{' '}
              sur{' '}
              <span className="font-medium text-slate-900">{pagination.total}</span>
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 text-slate-500 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:border-transparent transition-all"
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
                className="p-2 text-slate-500 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:border-transparent transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1 — Revenus Espaces */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center shrink-0">
              <TrendingUp size={22} className="text-violet-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Revenus Totaux — Espaces</h3>
              <p className="text-xs text-slate-500 mt-0.5">Toutes réservations confirmées</p>
              <p className="text-2xl font-bold text-slate-900 mt-2">
                {Number(stats.total_revenus ?? 0).toLocaleString('fr-FR', {
                  style: 'currency',
                  currency: 'MAD',
                })}
              </p>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100">
            <a
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-600 hover:text-violet-700 transition-colors group"
            >
              Voir le tableau de bord
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Card 2 — Maintenance */}
        <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-6 flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
              <ShieldAlert size={22} className="text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Espaces en Maintenance</h3>
              <p className="text-xs text-slate-500 mt-0.5">Nécessitent une attention</p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                <span className="font-semibold text-amber-600">
                  {stats.maintenance} espace{stats.maintenance !== 1 ? 's' : ''}
                </span>{' '}
                {stats.maintenance !== 1 ? 'sont' : 'est'} actuellement en maintenance et
                {stats.maintenance !== 1 ? ' ne sont' : " n'est"} pas disponibles à la réservation.
              </p>
            </div>
          </div>
          <div className="pt-2 border-t border-amber-100">
            <button
              onClick={() => { setStatusFilter('maintenance'); setCurrentPage(1); }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600 hover:text-amber-700 transition-colors group"
            >
              Voir les espaces en maintenance
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSpaces;
