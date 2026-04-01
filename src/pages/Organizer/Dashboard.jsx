import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';

const OrganizerDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [recentEvents, setRecentEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchAll = async () => {
      try {
        const [dashRes, eventsRes, activitiesRes] = await Promise.all([
          api.get('/organizer/dashboard'),
          api.get('/organizer/recent-events'),
          api.get('/organizer/activity-feed')
        ]);
        if (isMounted) {
          setData(dashRes.data);
          setLoading(false);
          setRecentEvents(eventsRes.data);
          setEventsLoading(false);
          setActivities(activitiesRes.data);
          setActivitiesLoading(false);
        }
      } catch (error) {
        console.error("Erreur de chargement du dashboard :", error);
        if (isMounted) {
          setLoading(false);
          setEventsLoading(false);
          setActivitiesLoading(false);
        }
      }
    };
    fetchAll();
    return () => { isMounted = false; };
  }, []);

  const renderRecentEvents = () => {
    if (eventsLoading) {
      return Array(3).fill(0).map((_, i) => (
        <div key={i} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 animate-pulse">
          <div className="flex items-center gap-3 w-2/3">
            <div className="w-10 h-10 rounded-lg bg-gray-100 shrink-0"></div>
            <div className="w-full">
              <div className="h-4 w-3/4 bg-gray-200 rounded mb-1.5"></div>
              <div className="h-3 w-1/2 bg-gray-100 rounded"></div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
             <div className="h-4 w-16 bg-gray-100 rounded"></div>
             <div className="h-6 w-20 bg-gray-50 rounded px-2"></div>
          </div>
        </div>
      ));
    }

    if (!recentEvents || recentEvents.length === 0) {
      return <div className="py-5 text-center text-sm font-medium text-gray-400">Aucun événement récent.</div>;
    }

    return recentEvents.map(({ id, thumbnail, name, city, date, revenue, status, statusColor }) => (
      <div key={id} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-gray-50 last:border-0 gap-3">
        <div className="flex items-center gap-3">
          <img src={thumbnail} alt={name} className="w-10 h-10 rounded-lg object-cover border border-gray-100 shrink-0" />
          <div>
            <div className="text-[13px] font-bold text-slate-800 tracking-tight leading-tight line-clamp-1">{name}</div>
            <div className="text-[11px] text-gray-400 mt-0.5">{city} • {date}</div>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0 mt-1 sm:mt-0">
          <span className="text-[13px] font-bold text-slate-700">{(revenue || 0).toLocaleString()} MAD</span>
          <span className="text-[10px] font-bold px-2 py-1 flex items-center gap-1.5 rounded-md tracking-wide" style={{ color: statusColor, backgroundColor: `${statusColor}15` }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }}></span>
            {status}
          </span>
        </div>
      </div>
    ));
  };

  const renderActivityFeed = () => {
    if (activitiesLoading) {
      return Array(4).fill(0).map((_, i) => (
        <div key={i} className="flex items-start gap-3 animate-pulse mb-4 last:mb-0">
           <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-gray-200"></div>
           <div className="w-full">
             <div className="h-3 w-[90%] bg-gray-100 rounded mb-2"></div>
             <div className="h-2.5 w-16 bg-gray-50 rounded"></div>
           </div>
        </div>
      ));
    }

    if (!activities || activities.length === 0) {
      return <div className="py-5 text-center text-sm font-medium text-gray-400">Aucune activité récente.</div>;
    }

    return activities.map(({ id, text, timestamp, color }) => (
      <div key={id} className="flex items-start gap-3">
        <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: color }}></span>
        <div>
          <div className="text-[13px] font-medium text-slate-700 leading-snug">{text}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">{timestamp}</div>
        </div>
      </div>
    ));
  };

  const renderKpiCards = () => {
    if (loading) {
      return Array(4).fill(0).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse">
          <div className="w-10 h-10 rounded-lg bg-gray-100 mb-3"></div>
          <div className="h-7 w-20 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 w-24 bg-gray-100 rounded mb-2"></div>
          <div className="h-3 w-16 bg-gray-100 rounded mt-2"></div>
        </div>
      ));
    }

    const { published_count, total_revenue, tickets_sold, conversion_rate } = data || {};

    const kpis = [
      { label: 'Événements publiés', value: published_count || '0', change: '+12% ce mois', color: '#0088FF', bgColor: '#EFF6FF', icon: '📅', up: true },
      { label: 'Revenus totaux', value: `${(total_revenue || 0).toLocaleString()} MAD`, change: '+8.4% ce mois', color: '#10B981', bgColor: '#ECFDF5', icon: '💰', up: true },
      { label: 'Billets vendus', value: (tickets_sold || 0).toLocaleString(), change: '+15% vs mois dernier', color: '#F97316', bgColor: '#FFF7ED', icon: '🎫', up: true },
      { label: 'Taux de conversion', value: `${conversion_rate || '0'}%`, change: '+2.1% cette semaine', color: '#8B5CF6', bgColor: '#F5F3FF', icon: '⚡', up: true },
    ];

    return kpis.map(({ label, value, change, bgColor, icon, up }) => (
      <div key={label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm shadow-gray-100/50">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg mb-3" style={{ backgroundColor: bgColor }}>
          {icon}
        </div>
        <div className="text-2xl font-bold text-slate-900 tracking-tight">{value}</div>
        <div className="text-xs text-gray-400 mt-0.5">{label}</div>
        <div className={`text-[11px] font-medium mt-2 flex items-center gap-1 ${up ? 'text-emerald-500' : 'text-red-500'}`}>
          {up ? '↑' : '↓'} {change}
        </div>
      </div>
    ));
  };

  return (
    <div className="p-8 lg:p-10 min-h-full">
      <div className="max-w-6xl">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tableau de bord</h1>
            <p className="text-sm text-gray-400 mt-1">Voici ce qui se passe avec vos événements.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2.5 bg-white border border-gray-200 text-sm font-semibold text-slate-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
              Exporter
            </button>
            <button 
              onClick={() => navigate('/organisateur/create')}
              className="px-4 py-2.5 bg-[#0088FF] text-white text-sm font-semibold rounded-xl hover:bg-[#0077EE] transition-all duration-200 shadow-lg shadow-[#0088FF]/20 flex items-center gap-2 group"
            >
              <svg 
                className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" 
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Nouvel Événement
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {renderKpiCards()}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8 shadow-sm">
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
              <div key={month} className="flex flex-col items-center gap-2 flex-1 group">
                <div className="w-full bg-emerald-50 rounded-t-md transition-all duration-300 hover:bg-emerald-100 group-hover:-translate-y-1" style={{ height }}></div>
                <span className="text-[11px] text-gray-400">{month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Événements récents</h3>
              <span className="text-xs font-medium text-[#0088FF] cursor-pointer hover:underline">Voir tout →</span>
            </div>
            <div className="space-y-1">
              {renderRecentEvents()}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Activité récente</h3>
            <div className="space-y-4">
              {renderActivityFeed()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizerDashboard;
