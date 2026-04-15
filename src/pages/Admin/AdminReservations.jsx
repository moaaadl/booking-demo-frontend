import { useEffect, useState, useCallback } from 'react';
import {
  Ticket,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  User as UserIcon,
} from 'lucide-react';
import api from '@/lib/api';

/* ─────────────────────── helpers ─────────────────────── */

const fmt = (n) =>
  typeof n === 'number' ? n.toLocaleString('fr-FR') : '—';

const fmtEur = (n) =>
  typeof n === 'number'
    ? n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
    : '—';

const TABS = [
  { key: '',           label: 'Toutes' },
  { key: 'confirmees', label: 'Confirmées' },
  { key: 'en_attente', label: 'En attente' },
  { key: 'annulees',   label: 'Annulées' },
];

const PAYMENT_BADGE = {
  PAYPAL: { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200' },
  STRIPE: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  CMI:    { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
};

const STATUS_MAP = {
  confirme: { icon: <CheckCircle size={15} />, color: '#10B981', label: 'Confirmée' },
  en_attente: { icon: <Clock size={15} />, color: '#F59E0B', label: 'En attente' },
  annule: { icon: <XCircle size={15} />, color: '#EF4444', label: 'Annulée' },
};

/* ─────────────────────── component ─────────────────────── */

const AdminReservations = () => {
  /* state */
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState({ total: 0, confirmee: 0, en_attente: 0, annulee: 0 });
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [activeTab, setActiveTab] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [events, setEvents] = useState([]);

  /* fetch reservations */
  const fetchReservations = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: currentPage, per_page: 15 };
      if (activeTab) params.status = activeTab;
      if (eventFilter) params.event_id = eventFilter;
      if (searchTerm) params.search = searchTerm;

      const { data: res } = await api.get('/admin/reservations', { params });

      setReservations(res.data || []);
      if (res.meta) {
        setPagination({
          current_page: res.meta.current_page,
          last_page: res.meta.last_page,
          total: res.meta.total,
        });
        if (res.meta.stats) setStats(res.meta.stats);
        if (res.meta.events) setEvents(res.meta.events);
      }
    } catch (err) {
      console.error('Failed to load reservations:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, activeTab, eventFilter, searchTerm]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  /* reset page when filters change */
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, eventFilter, searchTerm]);

  /* CSV export */
  const handleExport = async () => {
    setExporting(true);
    try {
      const params = {};
      if (activeTab) params.status = activeTab;
      if (eventFilter) params.event_id = eventFilter;
      if (searchTerm) params.search = searchTerm;

      const { data } = await api.get('/admin/reservations/export', {
        params,
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reservations_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  /* helpers */
  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  /* ─── KPI cards ─── */
  const kpis = [
    {
      label: 'Total réservations',
      value: stats.total || 0,
    },
    {
      label: 'Confirmées',
      value: stats.confirmees || 0,
      badge: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: <CheckCircle size={11} className="mr-0.5" />, label: 'Validé' }
    },
    {
      label: 'En attente',
      value: stats.en_attente || 0,
      badge: { bg: 'bg-amber-50', text: 'text-amber-700', icon: <Clock size={11} className="mr-0.5" />, label: 'Action requise' }
    },
    {
      label: 'Annulées',
      value: stats.annulees || 0,
      badge: stats.annulees > 0 ? { bg: 'bg-red-50', text: 'text-red-700', icon: <XCircle size={11} className="mr-0.5" />, label: 'Annulé' } : null,
      danger: true
    },
  ];

  /* ─── render ─── */
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 flex-1 min-w-0">
      {/* ══════ HEADER ══════ */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Réservations</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gérer et suivre toutes les réservations de la plateforme.
          </p>
        </div>

        <button
          id="export-csv-btn"
          onClick={handleExport}
          disabled={exporting}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 text-sm font-medium rounded-lg transition-all disabled:opacity-50 shadow-sm cursor-pointer"
        >
          {exporting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Download size={16} />
          )}
          <span>Exporter CSV</span>
        </button>
      </div>

      {/* ══════ KPI CARDS ══════ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <div
            key={kpi.label}
            className={`bg-white rounded-xl shadow-sm border p-5 ${
              kpi.danger ? 'border-red-200 bg-red-50/30' : 'border-slate-200'
            }`}
          >
            <span className={`text-sm font-medium ${kpi.danger ? 'text-red-800' : 'text-slate-500'}`}>
              {kpi.label}
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={`text-3xl font-bold ${kpi.danger ? 'text-red-900' : 'text-slate-900'}`}>
                {fmt(kpi.value)}
              </span>
              {kpi.badge && (
                <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${kpi.badge.bg} ${kpi.badge.text}`}>
                  {kpi.badge.icon}
                  {kpi.badge.label}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ══════ TABLE ══════ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
        {/* ══════ FILTERS BAR ══════ */}
        <div className="flex flex-col border-b border-slate-200">
          <div className="flex overflow-x-auto hide-scrollbar px-6 pt-2">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.key
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-4 flex flex-col sm:flex-row gap-3 bg-slate-50/50">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="reservation-search"
                type="text"
                placeholder="Rechercher référence, client…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>
            
            <div className="sm:w-64 relative">
              <select
                id="event-filter"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="w-full appearance-none pl-4 pr-10 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white cursor-pointer"
              >
                <option value="">Tous les événements</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.titre}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500">
              <tr>
                {['Référence', 'Client', 'Événement', 'Billets', 'Total', 'Paiement', 'Statut', 'Date'].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-6 py-4 font-medium"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-20 text-center">
                    <Loader2 className="animate-spin text-blue-600 mx-auto" size={32} />
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-20 text-center">
                    <Ticket className="text-slate-300 mx-auto mb-3" size={48} />
                    <p className="text-slate-500">Aucune réservation trouvée.</p>
                  </td>
                </tr>
              ) : (
                reservations.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    {/* Reference */}
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-blue-600 hover:text-blue-800 cursor-pointer transition-colors">
                        {r.reference}
                      </span>
                    </td>

                    {/* Client */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {r.client_avatar ? (
                          <img
                            src={r.client_avatar}
                            alt={r.client_name}
                            className="w-9 h-9 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {getInitials(r.client_name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {r.client_name || 'N/A'}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {r.client_email || ''}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Event */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-700 line-clamp-1 max-w-[200px] truncate">{r.evenement || 'N/A'}</span>
                    </td>

                    {/* Tickets */}
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center justify-center w-7 h-7 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg">
                        {r.billets_count}
                      </span>
                    </td>

                    {/* Total */}
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-slate-800">
                        {fmtEur(Number(r.total_eur))}
                      </span>
                    </td>

                    {/* Payment method */}
                    <td className="px-6 py-4">
                      {r.paiement_badge && r.paiement_badge !== 'N/A' ? (
                        <span
                          className={`inline-flex items-center px-2.5 py-1 text-[11px] font-bold rounded-md border ${
                            PAYMENT_BADGE[r.paiement_badge]?.bg || 'bg-slate-50'
                          } ${PAYMENT_BADGE[r.paiement_badge]?.text || 'text-slate-600'} ${
                            PAYMENT_BADGE[r.paiement_badge]?.border || 'border-slate-200'
                          }`}
                        >
                          {r.paiement_badge}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{
                          backgroundColor: STATUS_MAP[r.statut] ? `${STATUS_MAP[r.statut].color}15` : '#f3f4f6',
                          color: STATUS_MAP[r.statut] ? STATUS_MAP[r.statut].color : '#6b7280',
                        }}
                      >
                        {STATUS_MAP[r.statut]?.icon || ''}
                        {STATUS_MAP[r.statut]?.label || r.statut}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-slate-500">
                        {r.date ? new Date(r.date.replace(' ', 'T')).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        }) : '—'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ══════ PAGINATION ══════ */}
        {pagination && pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50 rounded-b-xl">
            <span className="text-sm text-slate-500">
              <span className="font-medium text-slate-900">{pagination.total}</span> réservations
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 text-slate-500 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg disabled:opacity-50 transition-all cursor-pointer"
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
                className="p-2 text-slate-500 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg disabled:opacity-50 transition-all cursor-pointer"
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

export default AdminReservations;
