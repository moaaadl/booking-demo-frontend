import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Loader2, Wifi, WifiOff, Building2, CalendarDays } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api, { resolveStorageUrl } from '@/lib/api';
import { getEcho } from '@/lib/echo';

/**
 * Tableau de bord administrateur — version temps réel.
 *
 * La section "Événements & Espaces récents" + "Activité récente"
 * sont mises à jour en direct via Laravel Reverb (WebSocket public channel
 * `admin-dashboard`).
 *
 * Events écoutés :
 *  - `.dashboard.updated`  → refresh du tableau récent (events + spaces)
 *  - `.activity.occurred`  → prepend d'un item dans le feed d'activité
 */

/* ── Tooltip recharts ─────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-lg shadow-sm px-3 py-2">
      <p className="text-xs font-semibold text-slate-700">{label}</p>
      <p className="text-sm font-bold text-[#0088FF]">
        {payload[0]?.value} réservation{payload[0]?.value !== 1 ? 's' : ''}
      </p>
    </div>
  );
};

/* ── Live badge ───────────────────────────────────────────────── */
const LiveBadge = ({ connected }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase transition-colors ${
      connected
        ? 'bg-green-100 text-green-700'
        : 'bg-gray-100 text-gray-500'
    }`}
  >
    <span
      className={`w-1.5 h-1.5 rounded-full ${
        connected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
      }`}
    />
    {connected ? 'Live' : 'Hors-ligne'}
  </span>
);

/* ── New-item flash highlight component ───────────────────────── */
const FlashRow = ({ children, isNew }) => (
  <tr
    className={`hover:bg-gray-50 transition-colors ${
      isNew ? 'animate-[flashIn_1.5s_ease-out_forwards]' : ''
    }`}
  >
    {children}
  </tr>
);

/* ═══════════════════════════════════════════════════════════════ */
const AdminDashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);

  const [chartPeriod, setChartPeriod] = useState('month');
  const [chartData, setChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(true);

  // ── Recent items (events + spaces merged) ──
  const [recentItems, setRecentItems] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [newItemIds, setNewItemIds] = useState(new Set());

  // ── Activity feed ──
  const [activityFeed, setActivityFeed] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityPage, setActivityPage] = useState(1);
  const [activityHasMore, setActivityHasMore] = useState(true);
  const [newActivityIds, setNewActivityIds] = useState(new Set());

  // ── WebSocket connection state ──
  const [wsConnected, setWsConnected] = useState(false);
  const echoRef = useRef(null);
  const channelRef = useRef(null);

  /* ── Helpers ──────────────────────────────────────────────── */
  const flashItem = useCallback((id, setter) => {
    setter((prev) => new Set([...prev, id]));
    setTimeout(() => {
      setter((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 2000);
  }, []);

  /* ── KPIs ────────────────────────────────────────────────── */
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        const data = response.data?.data;
        if (data) setKpis(data.kpis || null);
      } catch (error) {
        console.error('Erreur KPI:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  /* ── Recent items (initial HTTP load) ───────────────────── */
  useEffect(() => {
    const fetchRecentItems = async () => {
      try {
        const response = await api.get('/admin/recent-events');
        setRecentItems(response.data?.data || []);
      } catch (error) {
        console.error('Erreur items récents:', error);
      } finally {
        setRecentLoading(false);
      }
    };
    fetchRecentItems();
  }, []);

  /* ── Activity feed (initial HTTP load) ──────────────────── */
  useEffect(() => {
    const fetchActivity = async () => {
      if (activityPage === 1) setActivityLoading(true);
      try {
        const response = await api.get('/admin/activity-feed', {
          params: { page: activityPage, per_page: 10 },
        });
        const newData = response.data?.data || [];
        const meta = response.data?.meta;

        if (activityPage === 1) {
          setActivityFeed(newData);
        } else {
          setActivityFeed((prev) => [...prev, ...newData]);
        }
        setActivityHasMore(meta?.has_more ?? false);
      } catch (error) {
        console.error('Erreur feed activité:', error);
      } finally {
        setActivityLoading(false);
      }
    };
    fetchActivity();
  }, [activityPage]);

  /* ── Chart ───────────────────────────────────────────────── */
  useEffect(() => {
    const fetchChart = async () => {
      setChartLoading(true);
      try {
        const response = await api.get('/admin/reservations-chart', {
          params: { period: chartPeriod },
        });
        setChartData(response.data?.data || []);
      } catch (error) {
        console.error('Erreur graphique:', error);
        setChartData([]);
      } finally {
        setChartLoading(false);
      }
    };
    fetchChart();
  }, [chartPeriod]);

  /* ── WebSocket — subscribe once on mount ─────────────────── */
  useEffect(() => {
    let echo;
    try {
      echo = getEcho();
      echoRef.current = echo;

      const channel = echo.channel('admin-dashboard');
      channelRef.current = channel;

      // Connection state
      echo.connector.pusher.connection.bind('connected', () => setWsConnected(true));
      echo.connector.pusher.connection.bind('disconnected', () => setWsConnected(false));
      echo.connector.pusher.connection.bind('unavailable', () => setWsConnected(false));

      // If already connected
      if (echo.connector.pusher.connection.state === 'connected') {
        setWsConnected(true);
      }

      /* dashboard.updated → replace recent-items table ──── */
      channel.listen('.dashboard.updated', (data) => {
        const items = data.recent_items ?? [];
        setRecentItems(items);
        // Flash the first (newest) item
        if (items.length > 0) {
          flashItem(items[0].id, setNewItemIds);
        }
      });

      /* activity.occurred → prepend item in feed ──────────── */
      channel.listen('.activity.occurred', (data) => {
        const item = data.activity;
        if (!item) return;
        setActivityFeed((prev) => {
          // Avoid duplicates
          if (prev.some((a) => a.id === item.id)) return prev;
          return [item, ...prev];
        });
        flashItem(item.id, setNewActivityIds);
      });
    } catch (err) {
      console.warn('WebSocket init failed:', err);
    }

    return () => {
      try {
        if (echoRef.current && channelRef.current) {
          echoRef.current.leave('admin-dashboard');
        }
      } catch {
        // Ignorer l'erreur
      }
    };
  }, [flashItem]);

  /* ── Stat cards definition ───────────────────────────────── */
  const statCards = [
    {
      key: 'user_count',
      label: 'Utilisateurs inscrits',
      value: kpis?.user_count?.value ?? null,
      change: kpis?.user_count?.change ?? null,
      bgColor: '#FFF7ED',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      key: 'events_count',
      label: 'Événements publiés',
      value: kpis?.events_count?.value ?? null,
      change: kpis?.events_count?.change ?? null,
      bgColor: '#EFF6FF',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      ),
    },
    {
      key: 'total_revenue',
      label: 'Revenus totaux',
      value: kpis?.total_revenue?.value ?? null,
      change: kpis?.total_revenue?.change ?? null,
      bgColor: '#ECFDF5',
      isCurrency: true,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
    {
      key: 'pending_reports',
      label: 'Signalements en attente',
      value: kpis?.pending_reports?.value ?? null,
      change: kpis?.pending_reports?.change ?? null,
      bgColor: '#FFFBEB',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" y1="22" x2="4" y2="15" />
        </svg>
      ),
    },
  ];

  /* ── Formatters ──────────────────────────────────────────── */
  const formatValue = (value, isCurrency = false) => {
    if (value === null) return '—';
    if (isCurrency) return `${Number(value).toLocaleString('fr-FR')} MAD`;
    return Number(value).toLocaleString('fr-FR');
  };

  const getTrend = (change) => {
    if (change === null) return null;
    if (change > 0) return { color: 'text-emerald-500', icon: <TrendingUp size={13} />, label: `+${change}%` };
    if (change < 0) return { color: 'text-red-500', icon: <TrendingDown size={13} />, label: `${change}%` };
    return { color: 'text-gray-400', icon: null, label: '0%' };
  };

  const getDotColor = (color) => {
    switch (color) {
      case 'green': return { bg: 'bg-green-100', innerBg: 'bg-green-500' };
      case 'amber':
      case 'orange': return { bg: 'bg-amber-100', innerBg: 'bg-amber-500' };
      case 'blue': return { bg: 'bg-blue-100', innerBg: 'bg-blue-500' };
      default: return { bg: 'bg-gray-100', innerBg: 'bg-gray-500' };
    }
  };

  const getStatusColor = (status) => {
    const s = status?.toLowerCase() ?? '';
    if (['actif', 'publié', 'disponible', 'en cours'].includes(s))
      return { bg: 'bg-green-100', text: 'text-green-700' };
    if (['complet', 'occupé'].includes(s))
      return { bg: 'bg-blue-100', text: 'text-blue-700' };
    if (['annulé', 'signalé', 'maintenance'].includes(s))
      return { bg: 'bg-red-100', text: 'text-red-700' };
    return { bg: 'bg-gray-100', text: 'text-gray-700' };
  };

  /* ── Render ──────────────────────────────────────────────── */
  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-gray-400 mt-1">Vue d'ensemble de la plateforme Eventify.</p>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ key, label, value, change, bgColor, icon, isCurrency }) => {
          const trend = getTrend(change);
          return (
            <div key={key} className="bg-white rounded-xl border border-gray-100 p-5">
              {loading ? (
                <div className="animate-pulse">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg mb-3" />
                  <div className="h-7 bg-gray-100 rounded w-20 mb-1.5" />
                  <div className="h-3 bg-gray-100 rounded w-32 mb-2" />
                  <div className="h-3 bg-gray-100 rounded w-16" />
                </div>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: bgColor }}>
                    {icon}
                  </div>
                  <div className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">
                    {formatValue(value, isCurrency)}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5 mb-2">{label}</div>
                  {trend && (
                    <div className={`flex items-center gap-1 text-[11px] font-semibold ${trend.color}`}>
                      {trend.icon}
                      <span>{trend.label} ce mois</span>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Réservations — Statistiques sur les{' '}
              {chartPeriod === 'week' ? '7 derniers jours' : '6 derniers mois'}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Tickets événements + réservations d'espaces</p>
          </div>
          <div className="flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-lg p-1">
            {[{ key: 'week', label: 'Semaine' }, { key: 'month', label: 'Mois' }].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setChartPeriod(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 ${
                  chartPeriod === key
                    ? 'bg-[#0088FF] text-white shadow-sm'
                    : 'text-gray-500 hover:text-slate-700 hover:bg-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-52 w-full">
          {chartLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="animate-spin text-[#0088FF]" size={28} />
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">
              Aucune donnée disponible pour cette période.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} allowDecimals={false} width={40} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#E2E8F0', strokeWidth: 1 }} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#0088FF"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#0088FF', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, fill: '#0088FF', stroke: '#fff', strokeWidth: 2 }}
                  animationDuration={600}
                  animationEasing="ease-in-out"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Bottom row: Recent Items + Activity Feed ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Left: Événements & Espaces récents — REAL-TIME */}
        <div className="bg-white rounded-xl border border-gray-100 flex flex-col h-[420px]">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white rounded-t-xl z-10">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">Événements &amp; Espaces récents</h3>
              <LiveBadge connected={wsConnected} />
            </div>
            <Link to="/admin/events" className="text-xs font-semibold text-[#0088FF] hover:underline">
              Voir tout →
            </Link>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Élément
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Revenus
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentLoading ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center">
                      <Loader2 className="animate-spin text-[#0088FF] mx-auto" size={28} />
                    </td>
                  </tr>
                ) : recentItems.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center text-sm text-gray-400">
                      Aucun élément récent.
                    </td>
                  </tr>
                ) : (
                  recentItems.map((item) => {
                    const statusColor = getStatusColor(item.status);
                    const isNew = newItemIds.has(item.id);
                    const isSpace = item.kind === 'space';
                    return (
                      <FlashRow key={item.id} isNew={isNew}>
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            {item.thumbnail ? (
                              <img
                                src={resolveStorageUrl(item.thumbnail)}
                                alt={item.name}
                                className="w-10 h-10 rounded-lg object-cover bg-gray-100 shrink-0"
                              />
                            ) : (
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isSpace ? 'bg-violet-50' : 'bg-blue-50'}`}>
                                {isSpace
                                  ? <Building2 size={18} className="text-violet-400" />
                                  : <CalendarDays size={18} className="text-blue-400" />
                                }
                              </div>
                            )}
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${isSpace ? 'bg-violet-100 text-violet-600' : 'bg-blue-100 text-blue-600'}`}>
                                  {isSpace ? 'Espace' : 'Événement'}
                                </span>
                              </div>
                              <div className="text-sm font-semibold text-slate-800 line-clamp-1 max-w-[130px] mt-0.5">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-gray-400 mt-0.5">
                                {item.date
                                  ? new Date(item.date).toLocaleDateString('fr-FR', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })
                                  : 'Date inconnue'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3">
                          <div className="text-sm font-semibold text-slate-700">
                            {formatValue(item.revenue, true)}
                          </div>
                        </td>
                        <td className="px-6 py-3 text-right">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${statusColor.bg} ${statusColor.text}`}>
                            {item.status}
                          </span>
                        </td>
                      </FlashRow>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Activité récente — REAL-TIME */}
        <div className="bg-white rounded-xl border border-gray-100 flex flex-col h-[420px]">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white rounded-t-xl z-10">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">Activité récente</h3>
              <LiveBadge connected={wsConnected} />
            </div>
            {wsConnected
              ? <Wifi size={14} className="text-green-500" />
              : <WifiOff size={14} className="text-gray-400" />
            }
          </div>

          <div className="flex-1 overflow-y-auto p-6 relative">
            {activityLoading && activityPage === 1 ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="animate-spin text-[#0088FF]" size={28} />
              </div>
            ) : activityFeed.length === 0 ? (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">
                Aucune activité récente.
              </div>
            ) : (
              <>
                <div className="relative before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-gray-100">
                  {activityFeed.map((item, idx) => {
                    const dotColor = getDotColor(item.color);
                    const isNew = newActivityIds.has(item.id);
                    return (
                      <div
                        key={item.id + idx}
                        className={`relative flex gap-4 mb-6 last:mb-0 transition-all duration-500 ${
                          isNew ? 'scale-[1.01] opacity-100' : ''
                        }`}
                      >
                        {/* Dot */}
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ring-[3px] ring-white ${dotColor.bg} ${isNew ? 'ring-[#0088FF]/30 ring-4' : ''}`}>
                          <div className={`w-2.5 h-2.5 rounded-full ${dotColor.innerBg} ${isNew ? 'animate-ping' : ''}`} />
                        </div>
                        {/* Content */}
                        <div className="flex-1 pb-1">
                          <p className={`text-sm font-semibold text-slate-800 leading-snug ${isNew ? 'text-slate-900' : ''}`}>
                            {item.action}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5 font-medium">
                            {item.relative_time}
                          </p>
                        </div>
                        {isNew && (
                          <span className="shrink-0 self-start mt-0.5 text-[9px] font-bold uppercase tracking-wide bg-[#0088FF] text-white px-1.5 py-0.5 rounded-full">
                            New
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {activityHasMore && (
                  <div className="pt-4 text-center pb-2">
                    <button
                      onClick={() => setActivityPage((p) => p + 1)}
                      disabled={activityLoading}
                      className="text-xs font-semibold text-[#0088FF] hover:text-blue-700 transition-colors disabled:opacity-50"
                    >
                      {activityLoading ? 'Chargement...' : "Charger plus d'activité"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Flash keyframe */}
      <style>{`
        @keyframes flashIn {
          0%   { background-color: #dbeafe; }
          100% { background-color: transparent; }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
