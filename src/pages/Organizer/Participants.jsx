import React, { useState, useEffect } from 'react';
import { Search, Users, CheckCircle, Clock, XCircle, Eye, ChevronLeft, ChevronRight, Filter, Download } from 'lucide-react';
import api from '@/lib/api';

const Participants = () => {
  const [data, setData] = useState({ participants: [], meta: null, stats: null, events: [] });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [eventFilter, setEventFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Debounce search effect to avoid hammering the API
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timerId);
  }, [search]);

  useEffect(() => {
    let isMounted = true;
    const fetchParticipants = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams({
          page: currentPage,
          status: statusFilter,
          event_id: eventFilter,
          search: debouncedSearch
        });
        
        const response = await api.get(`/organizer/participants?${queryParams.toString()}`);
        
        if (isMounted) {
          setData({
            participants: response.data.data || [],
            meta: response.data.meta || null,
            stats: response.data.stats || null,
            events: response.data.events || []
          });
          setLoading(false);
        }
      } catch (error) {
        console.error("Failed to load participants", error);
        if (isMounted) setLoading(false);
      }
    };
    
    fetchParticipants();
    return () => { isMounted = false; };
  }, [currentPage, statusFilter, eventFilter, debouncedSearch]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const renderSkeletons = () => {
    return Array(6).fill(0).map((_, i) => (
      <tr key={i} className="animate-pulse border-b border-gray-100 last:border-0 hover:bg-gray-50/50">
        <td className="px-6 py-4">
          <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
          <div className="h-3 w-20 bg-gray-100 rounded"></div>
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-40 bg-gray-100 rounded"></div>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gray-100"></div>
            <div className="h-4 w-12 bg-gray-200 rounded"></div>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
        </td>
        <td className="px-6 py-4">
          <div className="h-6 w-24 bg-gray-100 rounded-md"></div>
        </td>
        <td className="px-6 py-4 text-right">
          <div className="w-8 h-8 rounded-md bg-gray-100 ml-auto"></div>
        </td>
      </tr>
    ));
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const queryParams = new URLSearchParams({
        status: statusFilter,
        event_id: eventFilter,
        search: debouncedSearch
      });
      const response = await api.get(`/organizer/participants/export?${queryParams.toString()}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'participants.csv';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match && match.length === 2) {
          filename = match[1];
        } else if (contentDisposition.includes('filename=')) {
          filename = contentDisposition.split('filename=')[1].split(';')[0];
        }
      }
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export participants", error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-8 lg:p-10 min-h-full flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Participants</h1>
            <p className="text-sm text-gray-400 mt-1">Gérez vos réservations, billets et participants en temps réel.</p>
          </div>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="h-10 px-4 bg-white hover:bg-gray-50 border border-gray-200 text-sm font-bold text-slate-700 rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
          >
            {exporting ? (
              <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin"></div>
            ) : (
              <Download className="w-4 h-4 text-slate-500" />
            )}
            Exporter CSV
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Participants */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-50 text-[#0088FF]">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-md mb-auto">+2 cette sem.</span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">{loading ? '-' : data?.stats?.total}</div>
            <div className="text-xs text-gray-400 font-medium mt-1">Total participants</div>
          </div>
          
          {/* Confirmés */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-emerald-50 text-[#10B981]">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">{loading ? '-' : data?.stats?.confirmed}</div>
            <div className="text-xs text-gray-400 font-medium mt-1 mb-2">Confirmés</div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full mt-auto">
              <div className="h-full bg-[#10B981] rounded-full" style={{ width: `${data?.stats?.confirmed_percent || 0}%` }}></div>
            </div>
          </div>

          {/* En attente */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-amber-50 text-[#F59E0B] mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">{loading ? '-' : data?.stats?.pending}</div>
            <div className="text-xs text-gray-400 font-medium mt-1">En attente</div>
          </div>

          {/* Annulés */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-50 text-[#EF4444]">
                <XCircle className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded-md mb-auto">-15% ce mois</span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">{loading ? '-' : data?.stats?.canceled}</div>
            <div className="text-xs text-gray-400 font-medium mt-1">Annulés</div>
          </div>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Rechercher (Nom, Email, Réf...)" 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-9 pr-4 py-2.5 bg-white border border-gray-200 text-sm font-medium text-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] transition-all w-full sm:w-72 shadow-sm"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <select 
                value={eventFilter}
                onChange={(e) => { setEventFilter(e.target.value); setCurrentPage(1); }}
                className="appearance-none pl-4 pr-10 py-2.5 bg-white border border-gray-200 text-sm font-medium text-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] transition-all shadow-sm cursor-pointer min-w-[180px]"
              >
                <option value="all">Tous les événements</option>
                {!loading && data?.events?.map(ev => (
                  <option key={ev.id} value={ev.id}>{ev.name}</option>
                ))}
              </select>
              <Filter className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select 
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                className="appearance-none pl-4 pr-10 py-2.5 bg-white border border-gray-200 text-sm font-medium text-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] transition-all shadow-sm cursor-pointer"
              >
                <option value="all">Statut (Tous)</option>
                <option value="confirme">Confirmé</option>
                <option value="en_attente">En attente</option>
                <option value="annule">Annulé</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col overflow-hidden w-full mb-8">
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-left">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Nom & Réf</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">E-mail</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Billets</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Statut</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Détails</th>
                </tr>
              </thead>
              <tbody>
                {loading ? renderSkeletons() : (
                  data?.participants?.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                           <Users className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800">Aucun participant trouvé</h3>
                        <p className="text-xs text-gray-400 mt-1">Modifiez vos filtres ou effectuez une autre recherche.</p>
                      </td>
                    </tr>
                  ) : (
                    data?.participants?.map((participant) => (
                      <tr key={participant.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-[14px] font-bold text-slate-900 tracking-tight">{participant.name}</div>
                          <div className="text-[12px] font-mono text-gray-400 mt-0.5">{participant.reference}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-[13px] font-medium text-slate-600">{participant.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center">
                              {participant.tickets_count}
                            </span>
                            <span className="text-[12px] font-medium text-gray-500">Billet(s)</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-[13px] font-medium text-slate-800">{participant.date}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span 
                            className="text-[10px] font-bold px-2.5 py-1 flex items-center gap-1.5 rounded-md tracking-wide w-fit" 
                            style={{ color: participant.status_color, backgroundColor: `${participant.status_color}15` }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: participant.status_color }}></span>
                            {participant.status_label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="p-2 text-gray-400 hover:text-[#0088FF] hover:bg-[#0088FF]/10 rounded-lg transition-colors" title="Voir les détails">
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Component */}
          {data?.meta?.last_page > 1 && (
            <div className="border-t border-gray-100 p-4 flex items-center justify-between bg-white text-sm">
              <span className="text-gray-500 font-medium">Affichage {data.meta.from} à {data.meta.to} sur {data.meta.total}</span>
              <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="p-1.5 text-gray-400 hover:text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 hover:bg-gray-50 rounded-md transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1">
                  {/* Simplistic Pagination Logic displaying max 5 logical sequential numbers around active block mapping */}
                  {Array.from({ length: Math.min(5, data.meta.last_page) }, (_, i) => {
                    let pageNum = i + 1;
                    if (data.meta.last_page > 5 && currentPage > 3) {
                       pageNum = currentPage - 2 + i;
                       if (pageNum > data.meta.last_page) return null;
                    }
                    if (pageNum > data.meta.last_page) return null;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-7 h-7 flex items-center justify-center rounded-md font-bold text-xs transition-colors ${
                          currentPage === pageNum 
                            ? 'bg-[#0088FF] text-white shadow-sm' 
                            : 'text-gray-500 hover:bg-gray-100 text-slate-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                <button 
                  disabled={currentPage === data.meta.last_page}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="p-1.5 text-gray-400 hover:text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 hover:bg-gray-50 rounded-md transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Participants;
