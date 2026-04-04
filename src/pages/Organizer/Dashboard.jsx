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
      <div key={id} className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-gray-50 last:border-0 gap-4 group hover:bg-gray-50/50 -mx-2 px-2 rounded-xl transition-colors">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
             <img src={thumbnail} alt={name} className="w-12 h-12 rounded-[14px] object-cover border border-gray-100 shadow-sm" />
             <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-sm">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor }} />
             </div>
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-black text-slate-900 tracking-tight leading-tight line-clamp-1 group-hover:text-[#0088FF] transition-colors">{name}</div>
            <div className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-widest flex items-center gap-2">
              <span>{city}</span>
              <span className="w-1 h-1 rounded-full bg-gray-200" />
              <span>{date}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto shrink-0 mt-1 sm:mt-0">
          <div className="flex flex-col items-end">
            <span className="text-[15px] font-black text-slate-800">{(revenue || 0).toLocaleString()} MAD</span>
            <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest leading-none mt-1">Revenu</span>
          </div>
          <span className="text-[9px] font-black px-3 py-1.5 flex items-center gap-1.5 rounded-lg tracking-widest uppercase shadow-sm border border-gray-100 bg-white" style={{ color: statusColor }}>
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

    return kpis.map(({ label, value, change, bgColor, icon, up, color }) => (
      <div key={label} className="bg-white rounded-[22px] border border-gray-100 p-6 shadow-[0_2px_10px_rgba(30,41,59,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-300 group cursor-default">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-transform group-hover:scale-110" style={{ backgroundColor: bgColor }}>
            {icon}
          </div>
          <div className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider ${up ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'}`}>
            {up ? '↑' : '↓'} {change.split(' ')[0]}
          </div>
        </div>
        <div className="text-[26px] font-black text-slate-900 tracking-tight leading-none mb-1.5">{value}</div>
        <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{label}</div>
        <div className="mt-4 w-full h-1 bg-gray-50 rounded-full overflow-hidden">
           <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: up ? '75%' : '40%', backgroundColor: color }} />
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

        <div className="bg-white rounded-[24px] border border-gray-100 p-8 mb-8 shadow-[0_2px_15px_rgba(0,0,0,0.03)] animate-in slide-in-from-bottom-2 duration-500">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-900 tracking-tight">Réservations</h3>
              <p className="text-[11px] font-medium text-gray-400 mt-0.5">Analytique des 6 derniers mois</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#0088FF]/20 border border-[#0088FF]" />
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Tickets</span>
              </div>
            </div>
          </div>
          
          <div className="h-56 flex items-end justify-between gap-4 px-2">
            {[
              { month: 'Jan', height: '35%', val: 124 },
              { month: 'Fév', height: '52%', val: 184 },
              { month: 'Mar', height: '44%', val: 156 },
              { month: 'Avr', height: '68%', val: 242 },
              { month: 'Mai', height: '82%', val: 292 },
              { month: 'Jun', height: '70%', val: 249 },
            ].map(({ month, height, val }) => (
              <div key={month} className="flex flex-col items-center gap-4 flex-1 group">
                <div className="w-full relative">
                   <div 
                     className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10"
                   >
                     {val} tickets
                   </div>
                   <div 
                     className="w-full bg-[#0088FF]/5 rounded-t-xl transition-all duration-500 hover:bg-[#0088FF]/15 group-hover:shadow-[0_0_15px_rgba(0,136,255,0.1)] relative overflow-hidden" 
                     style={{ height }}
                   >
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0088FF] to-[#0088FF]/80 h-[4px] rounded-full opacity-60 group-hover:h-full transition-all duration-500" />
                   </div>
                </div>
                <span className="text-[11px] font-black text-gray-400 group-hover:text-slate-900 transition-colors uppercase tracking-widest">{month}</span>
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
