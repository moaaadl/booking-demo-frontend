import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '@/lib/api';

/**
 * Tableau de bord administrateur.
 *
 * Affiche 4 KPIs avec leurs variations mensuelles (↑ vert / ↓ rouge),
 * les événements récents depuis l'API, et un bouton "+ Créer un événement".
 *
 * La sidebar et la topbar sont gérées par AdminLayout.
 * Ce composant rend uniquement le contenu de page.
 */
/**
 * Tooltip personnalisé pour le LineChart.
 */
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

const AdminDashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---- État du graphique de réservations ----
  const [chartPeriod, setChartPeriod] = useState('month'); // 'week' | 'month'
  const [chartData, setChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(true);

  // ---- État des événements récents ----
  const [recentEvents, setRecentEvents] = useState([]);
  const [recentEventsLoading, setRecentEventsLoading] = useState(true);

  // ---- État de l'activité récente ----
  const [activityFeed, setActivityFeed] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityPage, setActivityPage] = useState(1);
  const [activityHasMore, setActivityHasMore] = useState(true);

  // Chargement des KPIs
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        const data = response.data?.data;
        if (data) setKpis(data.kpis || null);
      } catch (error) {
        console.error('Erreur lors du chargement du dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // Chargement des événements récents
  useEffect(() => {
    const fetchRecentEvents = async () => {
      try {
        const response = await api.get('/admin/recent-events');
        setRecentEvents(response.data?.data || []);
      } catch (error) {
        console.error('Erreur lors du chargement des événements récents:', error);
      } finally {
        setRecentEventsLoading(false);
      }
    };
    fetchRecentEvents();
  }, []);

  // Chargement de l'activité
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
        console.error('Erreur lors du chargement du feed:', error);
      } finally {
        setActivityLoading(false);
      }
    };
    fetchActivity();
  }, [activityPage]);

  // Chargement du graphique de réservations (re-déclenché à chaque changement de période)
  useEffect(() => {
    const fetchChart = async () => {
      setChartLoading(true);
      try {
        const response = await api.get('/admin/reservations-chart', {
          params: { period: chartPeriod },
        });
        setChartData(response.data?.data || []);
      } catch (error) {
        console.error('Erreur lors du chargement du graphique:', error);
        setChartData([]);
      } finally {
        setChartLoading(false);
      }
    };

    fetchChart();
  }, [chartPeriod]);

  /**
   * Définition des 4 cartes KPI.
   * Les valeurs et changements sont injectés depuis l'état kpis.
   */
  const statCards = [
    {
      key: 'user_count',
      label: 'Utilisateurs inscrits',
      value: kpis?.user_count?.value ?? null,
      change: kpis?.user_count?.change ?? null,
      bgColor: '#FFF7ED',
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-orange-500"
        >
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
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-blue-500"
        >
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
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-emerald-500"
        >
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
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-amber-500"
        >
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" y1="22" x2="4" y2="15" />
        </svg>
      ),
    },
  ];

  /**
   * Formate la valeur selon le type de KPI.
   */
  const formatValue = (value, isCurrency = false) => {
    if (value === null) return '—';
    if (isCurrency) {
      return `${Number(value).toLocaleString('fr-FR')} MAD`;
    }
    return Number(value).toLocaleString('fr-FR');
  };

  /**
   * Couleurs et icônes de tendance.
   * change > 0 → vert ↑
   * change < 0 → rouge ↓
   * change === 0 → gris =
   */
  const getTrend = (change) => {
    if (change === null) return null;
    if (change > 0) {
      return {
        color: 'text-emerald-500',
        icon: <TrendingUp size={13} />,
        label: `+${change}%`,
      };
    }
    if (change < 0) {
      return {
        color: 'text-red-500',
        icon: <TrendingDown size={13} />,
        label: `${change}%`,
      };
    }
    return {
      color: 'text-gray-400',
      icon: null,
      label: '0%',
    };
  };

  /**
   * Correspondance des couleurs pour l'activité.
   */
  const getDotColor = (color) => {
    switch (color) {
      case 'green':
        return { bg: 'bg-green-100', innerBg: 'bg-green-500' };
      case 'amber':
      case 'orange':
        return { bg: 'bg-amber-100', innerBg: 'bg-amber-500' };
      case 'blue':
        return { bg: 'bg-blue-100', innerBg: 'bg-blue-500' };
      default:
        return { bg: 'bg-gray-100', innerBg: 'bg-gray-500' };
    }
  };

  /**
   * Correspondance des statuts d'événement vers couleur (tableau événements récents).
   */
  const getStatusColor = (status) => {
    switch (status) {
      case 'Actif':
        return { bg: 'bg-green-100', text: 'text-green-700' };
      case 'Complet':
        return { bg: 'bg-blue-100', text: 'text-blue-700' };
      case 'Draft':
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700' };
    }
  };

  return (
    <div className="max-w-6xl">
      {/* ========== EN-TÊTE + BOUTON CRÉER ========== */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-gray-400 mt-1">Vue d'ensemble de la plateforme Eventify.</p>
        </div>

        {/* Bouton bleu "+ Créer un événement" — haut droite */}
        <Link
          to="/organisateur/create"
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0088FF] text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm"
        >
          <Plus size={18} />
          <span>Créer un événement</span>
        </Link>
      </div>

      {/* ========== 4 CARTES KPI ========== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ key, label, value, change, bgColor, icon, isCurrency }) => {
          const trend = getTrend(change);

          return (
            <div key={key} className="bg-white rounded-xl border border-gray-100 p-5">
              {loading ? (
                /* Skeleton pendant le chargement */
                <div className="animate-pulse">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg mb-3" />
                  <div className="h-7 bg-gray-100 rounded w-20 mb-1.5" />
                  <div className="h-3 bg-gray-100 rounded w-32 mb-2" />
                  <div className="h-3 bg-gray-100 rounded w-16" />
                </div>
              ) : (
                <>
                  {/* Icône KPI */}
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                    style={{ backgroundColor: bgColor }}
                  >
                    {icon}
                  </div>

                  {/* Valeur principale */}
                  <div className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">
                    {formatValue(value, isCurrency)}
                  </div>

                  {/* Label */}
                  <div className="text-xs text-gray-400 mt-0.5 mb-2">{label}</div>

                  {/* Tendance mensuelle : ↑ vert ou ↓ rouge */}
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

      {/* ========== GRAPHIQUE RÉSERVATIONS — LINE CHART RECHARTS ========== */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        {/* En-tête : titre + toggle Semaine / Mois */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Réservations — Statistiques sur les{' '}
              {chartPeriod === 'week' ? '7 derniers jours' : '6 derniers mois'}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Tickets événements + réservations d'espaces
            </p>
          </div>

          {/* Boutons toggle Semaine / Mois */}
          <div className="flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-lg p-1">
            {[
              { key: 'week',  label: 'Semaine' },
              { key: 'month', label: 'Mois' },
            ].map(({ key, label }) => (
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

        {/* Zone graphique : loader ou LineChart */}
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
              <LineChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                {/* Grille de fond légère */}
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />

                {/* Axe X — labels des périodes */}
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />

                {/* Axe Y — nombre de réservations */}
                <YAxis
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  width={40}
                />

                {/* Tooltip personnalisé au survol */}
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ stroke: '#E2E8F0', strokeWidth: 1 }}
                />

                {/* Courbe lisse bleue */}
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

      {/* ========== ÉVÉNEMENTS RÉCENTS + ACTIVITÉ RÉCENTE ========== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Colonne Gauche : Tableau des événements récents */}
        <div className="bg-white rounded-xl border border-gray-100 flex flex-col h-[400px]">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white rounded-t-xl z-10">
            <h3 className="text-sm font-bold text-slate-900">Événements récents</h3>
            <Link
              to="/admin/events"
              className="text-xs font-semibold text-[#0088FF] hover:underline"
            >
              Voir tout →
            </Link>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Événement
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
                {recentEventsLoading ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center">
                      <Loader2 className="animate-spin text-[#0088FF] mx-auto" size={28} />
                    </td>
                  </tr>
                ) : recentEvents.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center text-sm text-gray-400">
                      Aucun événement récent.
                    </td>
                  </tr>
                ) : (
                  recentEvents.map((event) => {
                    const statusColor = getStatusColor(event.status);
                    return (
                      <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            {event.thumbnail ? (
                              <img
                                src={event.thumbnail}
                                alt={event.name}
                                className="w-10 h-10 rounded-lg object-cover bg-gray-100 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 text-gray-400 text-[10px] font-medium">
                                N/A
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-semibold text-slate-800 line-clamp-1 max-w-[150px]">
                                {event.name}
                              </div>
                              <div className="text-[11px] text-gray-400 mt-0.5">
                                {event.date
                                  ? new Date(event.date).toLocaleDateString('fr-FR', {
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
                            {formatValue(event.revenue, true)}
                          </div>
                        </td>
                        <td className="px-6 py-3 text-right">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${statusColor.bg} ${statusColor.text}`}
                          >
                            {event.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Colonne Droite : Feed d'activité 100% cohérent */}
        <div className="bg-white rounded-xl border border-gray-100 flex flex-col h-[400px]">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white rounded-t-xl z-10">
            <h3 className="text-sm font-bold text-slate-900">Activité récente</h3>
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
                    return (
                      <div key={item.id + idx} className="relative flex gap-4 mb-6 last:mb-0">
                        {/* Point d'activité par-dessus la ligne */}
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ring-[3px] ring-white ${dotColor.bg}`}>
                          <div className={`w-2.5 h-2.5 rounded-full ${dotColor.innerBg}`} />
                        </div>
                        {/* Contenu de l'activité */}
                        <div className="flex-1 pb-1">
                          <p className="text-sm font-semibold text-slate-800 leading-snug">
                            {item.action}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5 font-medium">
                            {item.relative_time}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bouton Charger Plus */}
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
    </div>
  );
};

export default AdminDashboard;
