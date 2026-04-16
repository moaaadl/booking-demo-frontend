import { useEffect, useState, useCallback } from 'react';
import {
  Calendar, Eye, CircleSlash, Loader2, CheckCircle2,
  Search, ChevronLeft, ChevronRight, TrendingUp, Clock, AlertOctagon,
  Image as ImageIcon, ShieldAlert, ArrowUpRight
} from 'lucide-react';
import api, { resolveStorageUrl } from '@/lib/api';

/**
 * Page de gestion des événements pour l'admin.
 */
const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState({ total: 0, actifs: 0, en_attente: 0, signales: 0 });
  const [categories, setCategories] = useState([]);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: currentPage };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;

      const response = await api.get('/admin/events', { params });
      const result = response.data;

      setEvents(result.data?.data || result.data || []);
      if (result.meta) {
        setPagination({
          current_page: result.meta.current_page,
          last_page: result.meta.last_page,
          total: result.meta.total,
        });
        if (result.meta.stats) {
          setStats(result.meta.stats);
        }
        if (result.meta.categories) {
          setCategories(result.meta.categories);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des événements:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, categoryFilter, searchTerm]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleUpdateStatus = async (eventId, newStatus) => {
    setActionLoading(eventId);
    try {
      await api.patch(`/admin/events/${eventId}/status`, { statut: newStatus });
      fetchEvents();
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async (eventId) => {
    setActionLoading(eventId);
    try {
      await api.put(`/admin/events/${eventId}/approve`);
      fetchEvents();
    } catch (error) {
      console.error('Erreur lors de l\'approbation:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const tabs = [
    { id: '', label: 'Tous', count: stats.total },
    { id: 'actifs', label: 'Actifs', count: stats.actifs },
    { id: 'en_attente', label: 'En attente', count: stats.en_attente },
    { id: 'signales', label: 'Signalés', count: stats.signales },
  ];

  const getStatusBadge = (status) => {
    const config = {
      publie: { label: 'Actif', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      en_cours: { label: 'Actif', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      planifie: { label: 'En attente', className: 'bg-amber-100 text-amber-700 border-amber-200' },
      annule: { label: 'Signalé', className: 'bg-red-100 text-red-700 border-red-200' },
      termine: { label: 'Terminé', className: 'bg-gray-100 text-gray-700 border-gray-200' },
    };
    const c = config[status] || { label: status, className: 'bg-gray-100 text-gray-700 border-gray-200' };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${c.className}`}>
        {c.label}
      </span>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 flex-1 min-w-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Événements</h1>
          <p className="text-sm text-slate-500 mt-1">Gérer et modérer les événements de la plateforme.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-500">Total Événements</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{stats.total}</span>
              <span className="text-sm text-slate-500">(global)</span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-500">Actifs</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{stats.actifs}</span>
              <span className="inline-flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp size={12} className="mr-1" />Actif
              </span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-amber-200 bg-amber-50/30 p-5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-amber-800">En attente</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-amber-900">{stats.en_attente}</span>
              <span className="inline-flex items-center text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                <Clock size={12} className="mr-1" />Action requise
              </span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-red-200 bg-red-50/30 p-5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-red-800">Signalés</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-red-900">{stats.signales}</span>
              <span className="inline-flex items-center text-xs font-medium text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                <AlertOctagon size={12} className="mr-1" />Urgent
              </span>
            </div>
          </div>
        </div>
      </div>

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
                placeholder="Rechercher par nom..."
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
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 pr-8 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              >
                <option value="">Toutes les catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.nom}</option>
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
                <th className="px-6 py-4 font-medium">Événement</th>
                <th className="px-6 py-4 font-medium">Catégorie</th>
                <th className="px-6 py-4 font-medium">Date & Heure</th>
                <th className="px-6 py-4 font-medium">Participants</th>
                <th className="px-6 py-4 font-medium">Revenus</th>
                <th className="px-6 py-4 font-medium">Statut</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center">
                    <Loader2 className="animate-spin text-blue-600 mx-auto" size={32} />
                    <p className="mt-4 text-slate-500">Chargement des événements...</p>
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center flex-col items-center">
                    <Calendar className="text-slate-300 mx-auto mb-3" size={48} />
                    <p className="text-slate-500 text-base flex justify-center w-full">Aucun événement trouvé.</p>
                  </td>
                </tr>
              ) : (
                events.map((event) => {
                  const progress = event.capacite ? Math.min(100, Math.round((event.tickets_sold / event.capacite) * 100)) : 0;
                  const revenus = (event.tickets_sold * event.prix).toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' });
                  
                  return (
                    <tr key={event.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-16 bg-slate-100 rounded-md overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                            {event.thumbnail ? (
                              <img src={resolveStorageUrl(event.thumbnail)} alt={event.titre} className="h-full w-full object-cover" />
                            ) : (
                              <ImageIcon size={20} className="text-slate-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900 truncate max-w-[200px]" title={event.titre}>{event.titre}</div>
                            <div className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">Par {event.organizer_name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {event.categorie || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-slate-900">{event.date_formatted || '—'}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{event.time || '—'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5 w-32">
                          <div className="flex justify-between text-xs text-slate-600">
                            <span>{event.tickets_sold}</span>
                            <span className="text-slate-400">/ {event.capacite}</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${progress >= 90 ? 'bg-emerald-500' : progress >= 50 ? 'bg-blue-500' : 'bg-slate-300'}`} 
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {revenus}
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(event.statut)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {actionLoading === event.id ? (
                            <Loader2 size={18} className="animate-spin text-slate-400" />
                          ) : (
                            <>
                              <button
                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Voir les détails"
                              >
                                <Eye size={18} />
                              </button>
                              {(event.statut === 'planifie' || event.statut === 'en_attente') && (
                                <button
                                  onClick={() => handleApprove(event.id)}
                                  className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                  title="Approuver et publier"
                                >
                                  <CheckCircle2 size={18} />
                                </button>
                              )}
                              {event.statut !== 'annule' && (
                                <button
                                  onClick={() => handleUpdateStatus(event.id, 'annule')}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Bloquer / Signaler"
                                >
                                  <CircleSlash size={18} />
                                </button>
                              )}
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
              Affichage <span className="font-medium text-slate-900">{(pagination.current_page - 1) * Math.min(15, pagination.total) + Math.min(1, pagination.total)}</span> à <span className="font-medium text-slate-900">{Math.min(pagination.current_page * 15, pagination.total)}</span> sur <span className="font-medium text-slate-900">{pagination.total}</span>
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
        {/* Card 1 — Performance Mensuelle */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
              <TrendingUp size={22} className="text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Performance Mensuelle</h3>
              <p className="text-xs text-slate-500 mt-0.5">Croissance des réservations</p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Suivez l'évolution mensuelle des réservations et identifiez les tendances clés pour optimiser la gestion de votre plateforme.
              </p>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100">
            <a
              href="/admin/reports"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors group"
            >
              Consulter les rapports
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Card 2 — Support & Sécurité */}
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6 flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
              <ShieldAlert size={22} className="text-red-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Support &amp; Sécurité</h3>
              <p className="text-xs text-slate-500 mt-0.5">Événements à haut risque</p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                <span className="font-semibold text-red-600">{stats.signales} événement{stats.signales !== 1 ? 's' : ''} ont été signalé{stats.signales !== 1 ? 's' : ''}</span> et nécessitent une action immédiate de modération.
              </p>
            </div>
          </div>
          <div className="pt-2 border-t border-red-100">
            <a
              href="/admin/events?status=signales"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 transition-colors group"
            >
              Modérer maintenant
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEvents;
