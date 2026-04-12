import { useEffect, useState, useCallback } from 'react';
import {
  Ticket,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  ChevronDown,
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
  { key: 'confirme',   label: 'Confirmées' },
  { key: 'en_attente', label: 'En attente' },
  { key: 'annule',     label: 'Annulées' },
];

const PAYMENT_BADGE = {
  PAYPAL: { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200' },
  STRIPE: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  CMI:    { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
};

const STATUS_ICON_MAP = {
  confirme:   <CheckCircle size={15} />,
  en_attente: <Clock size={15} />,
  annule:     <XCircle size={15} />,
};

/* ─────────────────────── component ─────────────────────── */

const AdminReservations = () => {
  /* state */
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState({ total: 0, confirmees: 0, en_attente: 0, annulees: 0 });
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [activeTab, setActiveTab] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [events, setEvents] = useState([]);

  /* fetch events for dropdown */
  useEffect(() => {
    api.get('/admin/reservations/events-list')
      .then((r) => setEvents(r.data?.data || []))
      .catch(() => {});
  }, []);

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
      setPagination(res.pagination || null);
      if (res.statistics) setStats(res.statistics);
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
      value: stats.total,
      icon: <Ticket size={22} />,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      accent: 'border-l-blue-500',
    },
    {
      label: 'Confirmées',
      value: stats.confirmees,
      icon: <CheckCircle size={22} />,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      accent: 'border-l-emerald-500',
    },
    {
      label: 'En attente',
      value: stats.en_attente,
      icon: <Clock size={22} />,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      accent: 'border-l-amber-500',
    },
    {
      label: 'Annulées',
      value: stats.annulees,
      icon: <XCircle size={22} />,
      iconBg: 'bg-red-50',
      iconColor: 'text-red-600',
      accent: 'border-l-red-500',
    },
  ];

  /* ─── render ─── */
  return (
    <div className="space-y-6">
      {/* ══════ HEADER ══════ */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Réservations</h1>
          <p className="text-sm text-gray-400 mt-1">
            Gérer et suivre toutes les réservations de la plateforme.
          </p>
        </div>

        <button
          id="export-csv-btn"
          onClick={handleExport}
          disabled={exporting}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-all disabled:opacity-50 shadow-sm cursor-pointer"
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
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={`bg-white rounded-xl border border-gray-100 border-l-4 ${kpi.accent} p-5 card-fade-in`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                  {kpi.label}
                </p>
                <p className="text-2xl font-bold text-slate-900">{fmt(kpi.value)}</p>
              </div>
              <div className={`${kpi.iconBg} ${kpi.iconColor} p-3 rounded-xl`}>{kpi.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ══════ FILTERS BAR ══════ */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          {/* Status tabs */}
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-all duration-200 cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Event dropdown */}
          <div className="relative">
            <select
              id="event-filter"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 min-w-[200px] cursor-pointer"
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
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              id="reservation-search"
              type="text"
              placeholder="Rechercher référence, client…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
            />
          </div>
        </div>
      </div>

      {/* ══════ TABLE ══════ */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Référence', 'Client', 'Événement', 'Billets', 'Total', 'Paiement', 'Statut', 'Date'].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center">
                    <Loader2 className="animate-spin text-blue-500 mx-auto" size={28} />
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center text-gray-400 text-sm">
                    Aucune réservation trouvée.
                  </td>
                </tr>
              ) : (
                reservations.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    {/* Reference */}
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-blue-600 hover:text-blue-800 cursor-pointer transition-colors">
                        #{r.reference}
                      </span>
                    </td>

                    {/* Client */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {r.client?.avatar ? (
                          <img
                            src={r.client.avatar}
                            alt={r.client.name}
                            className="w-9 h-9 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                            {getInitials(r.client?.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 truncate">
                            {r.client?.name || 'N/A'}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {r.client?.email || ''}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Event */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700 line-clamp-1">{r.evenement || 'N/A'}</span>
                    </td>

                    {/* Tickets */}
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center justify-center w-7 h-7 bg-gray-100 text-slate-700 text-xs font-semibold rounded-lg">
                        {r.nb_tickets}
                      </span>
                    </td>

                    {/* Total */}
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-slate-800">
                        {fmtEur(r.montant_total)}
                      </span>
                    </td>

                    {/* Payment method */}
                    <td className="px-6 py-4">
                      {r.methode_paiement ? (
                        <span
                          className={`inline-flex items-center px-2.5 py-1 text-[11px] font-bold rounded-md border ${
                            PAYMENT_BADGE[r.methode_paiement]?.bg || 'bg-gray-50'
                          } ${PAYMENT_BADGE[r.methode_paiement]?.text || 'text-gray-600'} ${
                            PAYMENT_BADGE[r.methode_paiement]?.border || 'border-gray-200'
                          }`}
                        >
                          {r.methode_paiement}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full"
                        style={{
                          backgroundColor: `${r.status_color}15`,
                          color: r.status_color,
                        }}
                      >
                        {STATUS_ICON_MAP[r.statut]}
                        {r.status_label}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-500">{r.date}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ══════ PAGINATION ══════ */}
        {pagination && pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-400">
              Page {pagination.current_page} sur {pagination.last_page} · {fmt(pagination.total)}{' '}
              réservation{pagination.total > 1 ? 's' : ''}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors cursor-pointer"
              >
                ← Préc.
              </button>

              {/* Page numbers */}
              {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                let page;
                if (pagination.last_page <= 5) {
                  page = i + 1;
                } else if (currentPage <= 3) {
                  page = i + 1;
                } else if (currentPage >= pagination.last_page - 2) {
                  page = pagination.last_page - 4 + i;
                } else {
                  page = currentPage - 2 + i;
                }
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 text-xs rounded-lg transition-colors cursor-pointer ${
                      page === currentPage
                        ? 'bg-slate-900 text-white'
                        : 'border border-gray-200 hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage((p) => Math.min(pagination.last_page, p + 1))}
                disabled={currentPage === pagination.last_page}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors cursor-pointer"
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

export default AdminReservations;
