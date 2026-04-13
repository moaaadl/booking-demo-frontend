import { useEffect, useState } from 'react';
import {
  Calendar,
  Eye,
  OctagonMinus,
  Loader2,
  Search,
  TrendingUp,
  Clock,
  AlertTriangle,
  LayoutGrid,
} from 'lucide-react';
import api from '@/lib/api';

/**
 * Page de gestion des événements pour l'admin.
 *
 * Affiche tous les événements avec :
 * - 4 cartes KPI (Total / Actifs / En attente / Signalés)
 * - Onglets de filtrage par statut
 * - Barre de recherche + filtre catégorie
 * - Tableau riche : thumbnail, organisateur, catégorie, date/heure, participants (barre), revenus, badge statut, actions
 * - Pagination
 */
const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 128,
    actifs: 98,
    en_attente: 12,
    signales: 3,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeTab, setActiveTab] = useState('tous');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const CATEGORIES = [
    'Musique',
    'Sport',
    'Technologie',
    'Art',
    'Gastronomie',
    'Éducation',
    'Cinéma',
    'Mode',
  ];

  // Map tab → status param
  const TAB_STATUS = {
    tous: '',
    actifs: 'actif',
    en_attente: 'en_attente',
    signales: 'signale',
  };

  useEffect(() => {
    fetchEvents();
  }, [currentPage, searchTerm, categoryFilter, activeTab]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = { page: currentPage };
      if (searchTerm) params.search = searchTerm;
      if (categoryFilter) params.category = categoryFilter;
      const statusParam = TAB_STATUS[activeTab];
      if (statusParam) params.status = statusParam;

      const response = await api.get('/admin/events', { params });
      const result = response.data;

      setEvents(result.data?.data || result.data || []);

      if (result.statistics) {
        setStatistics(result.statistics);
      }

      if (result.data?.last_page) {
        setPagination({
          current_page: result.data.current_page,
          last_page: result.data.last_page,
          total: result.data.total,
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des événements:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Bloquer / débloquer un événement.
   */
  const handleBlock = async (eventId, currentStatus) => {
    const newStatus = currentStatus === 'actif' ? 'signale' : 'actif';
    setActionLoading(eventId);
    try {
      await api.patch(`/admin/events/${eventId}/status`, { statut: newStatus });
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, statut: newStatus } : e))
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      actif: {
        label: 'Actif',
        className: 'bg-green-100 text-green-700 border border-green-200',
      },
      en_attente: {
        label: 'En attente',
        className: 'bg-amber-100 text-amber-700 border border-amber-200',
        hint: 'Action requise',
      },
      signale: {
        label: 'Signalé',
        className: 'bg-red-100 text-red-700 border border-red-200',
        hint: 'Urgent',
      },
      approuve: {
        label: 'Actif',
        className: 'bg-green-100 text-green-700 border border-green-200',
      },
      annule: {
        label: 'Annulé',
        className: 'bg-gray-100 text-gray-600 border border-gray-200',
      },
    };
    const config = statusConfig[status] || {
      label: status,
      className: 'bg-gray-100 text-gray-700',
    };
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full ${config.className}`}
      >
        {config.label}
        {config.hint && (
          <span className="font-normal opacity-70">· {config.hint}</span>
        )}
      </span>
    );
  };

  // KPI cards definition
  const kpiCards = [
    {
      label: 'Total Évènements',
      value: statistics.total ?? 128,
      sub: 'global',
      icon: <LayoutGrid size={22} className="text-blue-600" />,
      bg: 'bg-blue-50',
      border: 'border-blue-100',
    },
    {
      label: 'Actifs',
      value: statistics.actifs ?? 98,
      sub: '+12%',
      subColor: 'text-green-600',
      icon: <TrendingUp size={22} className="text-green-600" />,
      bg: 'bg-green-50',
      border: 'border-green-100',
    },
    {
      label: 'En attente',
      value: statistics.en_attente ?? 12,
      sub: 'Action requise',
      subColor: 'text-amber-600',
      icon: <Clock size={22} className="text-amber-500" />,
      bg: 'bg-amber-50',
      border: 'border-amber-100',
    },
    {
      label: 'Signalés',
      value: statistics.signales ?? 3,
      sub: 'Urgent',
      subColor: 'text-red-600',
      icon: <AlertTriangle size={22} className="text-red-500" />,
      bg: 'bg-red-50',
      border: 'border-red-100',
    },
  ];

  // Tab definitions
  const tabs = [
    { key: 'tous', label: 'Tous', count: statistics.total ?? 128 },
    { key: 'actifs', label: 'Actifs', count: statistics.actifs ?? 98 },
    { key: 'en_attente', label: 'En attente', count: statistics.en_attente ?? 12 },
    { key: 'signales', label: 'Signalés', count: statistics.signales ?? 3 },
  ];

  const getTabCountColor = (key) => {
    if (key === 'en_attente') return 'bg-amber-100 text-amber-700';
    if (key === 'signales') return 'bg-red-100 text-red-700';
    return 'bg-gray-100 text-gray-600';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return { date: 'N/A', time: '' };
    const d = new Date(dateStr);
    return {
      date: d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };
  };

  const getParticipants = (event) => {
    const current = event.reservations_count ?? event.participants_count ?? 0;
    const total = event.capacite ?? event.capacity ?? 100;
    const pct = total > 0 ? Math.min(Math.round((current / total) * 100), 100) : 0;
    return { current, total, pct };
  };

  const getRevenu = (event) => {
    const rev = event.revenus ?? event.revenue ?? 0;
    return rev.toLocaleString('fr-MA') + ' MAD';
  };

  const getThumbnail = (event) => {
    return event.image_url ?? event.image ?? event.photo ?? null;
  };

  const getInitials = (title) => {
    if (!title) return '?';
    return title
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div>
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Évènements</h1>
        <p className="text-sm text-gray-400 mt-1">
          Gérer tous les évènements de la plateforme.
        </p>
      </div>

      {/* Cartes KPI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {kpiCards.map(({ label, value, sub, subColor, icon, bg, border }) => (
          <div
            key={label}
            className={`bg-white rounded-xl border ${border} p-4`}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-gray-400 font-medium">{label}</p>
              <div className={`${bg} p-2.5 rounded-xl`}>{icon}</div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            {sub && (
              <p className={`text-xs mt-1 ${subColor || 'text-gray-400'}`}>{sub}</p>
            )}
          </div>
        ))}
      </div>

      {/* Onglets */}
      <div className="bg-white rounded-xl border border-gray-100 mb-6 overflow-hidden">
        {/* Tabs row */}
        <div className="flex items-center border-b border-gray-100 px-4 gap-1 overflow-x-auto">
          {tabs.map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => {
                setActiveTab(key);
                setCurrentPage(1);
              }}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-slate-700'
              }`}
            >
              {label}
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  activeTab === key ? 'bg-blue-100 text-blue-700' : getTabCountColor(key)
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* Barre de recherche et filtre catégorie */}
        <div className="p-4 flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Rechercher un évènement..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
            />
          </div>

          {/* Category dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-600"
          >
            <option value="">Toutes les catégories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tableau des événements */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {[
                  'Évènement',
                  'Catégorie',
                  'Date & Heure',
                  'Participants',
                  'Revenus',
                  'Statut',
                  'Actions',
                ].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <Loader2 className="animate-spin text-blue-500 mx-auto" size={28} />
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center text-gray-400 text-sm"
                  >
                    Aucun évènement trouvé.
                  </td>
                </tr>
              ) : (
                events.map((event) => {
                  const { current, total, pct } = getParticipants(event);
                  const { date, time } = formatDate(event.date_debut);
                  const thumb = getThumbnail(event);

                  return (
                    <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                      {/* Évènement : thumbnail + nom + organisateur */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {/* Thumbnail */}
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={event.titre}
                              className="w-10 h-10 rounded-lg object-cover shrink-0 border border-gray-100"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {getInitials(event.titre)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-slate-800 text-sm truncate max-w-[180px]">
                              {event.titre || 'N/A'}
                            </div>
                            <div className="text-xs text-gray-400 truncate max-w-[180px]">
                              {event.organisateur?.user?.name ||
                                event.organizer?.name ||
                                'N/A'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Catégorie */}
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                          {event.categorie || event.category || 'N/A'}
                        </span>
                      </td>

                      {/* Date & Heure */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-slate-700">
                          <Calendar size={14} className="text-gray-400 shrink-0" />
                          <div>
                            <div className="font-medium">{date}</div>
                            {time && (
                              <div className="text-xs text-gray-400">{time}</div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Participants */}
                      <td className="px-6 py-4">
                        <div className="min-w-[120px]">
                          <div className="flex justify-between text-xs text-gray-600 mb-1">
                            <span className="font-medium">{current}</span>
                            <span className="text-gray-400">/ {total}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-all ${
                                pct >= 90
                                  ? 'bg-red-500'
                                  : pct >= 70
                                  ? 'bg-amber-500'
                                  : 'bg-blue-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5">{pct}%</div>
                        </div>
                      </td>

                      {/* Revenus */}
                      <td className="px-6 py-4 text-sm font-medium text-slate-700 whitespace-nowrap">
                        {getRevenu(event)}
                      </td>

                      {/* Statut */}
                      <td className="px-6 py-4">{getStatusBadge(event.statut)}</td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {actionLoading === event.id ? (
                            <Loader2 size={16} className="animate-spin text-blue-500" />
                          ) : (
                            <>
                              {/* Voir */}
                              <button
                                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Voir l'évènement"
                                onClick={() =>
                                  window.open(`/events/${event.id}`, '_blank')
                                }
                              >
                                <Eye size={16} />
                              </button>

                              {/* Bloquer / Débloquer */}
                              <button
                                onClick={() => handleBlock(event.id, event.statut)}
                                className={`p-1.5 rounded-lg transition-colors ${
                                  event.statut === 'signale'
                                    ? 'text-green-600 hover:bg-green-50'
                                    : 'text-red-500 hover:bg-red-50'
                                }`}
                                title={
                                  event.statut === 'signale'
                                    ? 'Réactiver'
                                    : 'Signaler / Bloquer'
                                }
                              >
                                <OctagonMinus size={16} />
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
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-400">
              Page {pagination.current_page} sur {pagination.last_page} (
              {pagination.total} évènements)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors"
              >
                ← Préc.
              </button>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(pagination.last_page, p + 1))
                }
                disabled={currentPage === pagination.last_page}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors"
              >
                Suiv. →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEvents;
