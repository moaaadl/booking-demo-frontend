import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Clock, Pencil, Trash2, ChevronLeft, ChevronRight, AlertTriangle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';

const MyEvents = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState({ events: [], meta: null, stats: null });
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const tabs = [
    { id: 'all', label: 'Tous' },
    { id: 'active', label: 'Actifs' },
    { id: 'draft', label: 'Brouillons' },
    { id: 'archived', label: 'Archivés' }
  ];

  useEffect(() => {
    let isMounted = true;
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ status: activeTab, page: currentPage });
        if (search) params.set('search', search);
        const response = await api.get(`/organizer/events?${params}`);
        if (isMounted) {
          setData({
            events: response.data.data || [],
            meta: response.data.meta || null,
            stats: response.data.stats || null
          });
          setLoading(false);
        }
      } catch (error) {
        console.error("Failed to load events", error);
        if (isMounted) setLoading(false);
      }
    };
    fetchEvents();
    return () => { isMounted = false; };
  }, [activeTab, currentPage, refreshTrigger, search]);

  const handleTabChange = (id) => {
    setActiveTab(id);
    setCurrentPage(1);
  };

  const openDeleteModal = (event) => {
    setEventToDelete(event);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!eventToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/organizer/events/${eventToDelete.id}`);
      setDeleteModalOpen(false);
      setEventToDelete(null);
      setRefreshTrigger(prev => prev + 1); // Refresh table payload
    } catch (error) {
      console.error("Failed to delete event", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = (event) => {
    // Navigates to the Create Event map routing passing the existing ID
    navigate(`/organisateur/create?edit=${event.id}`, { state: { event } });
  };

  // Render Table Skeletons
  const renderSkeletons = () => {
    return Array(5).fill(0).map((_, i) => (
      <tr key={i} className="animate-pulse border-b border-gray-100 last:border-0 hover:bg-gray-50/50">
        <td className="px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gray-100 shrink-0"></div>
            <div>
              <div className="h-4 w-48 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 w-32 bg-gray-100 rounded"></div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-24 bg-gray-200 rounded mb-2"></div>
          <div className="h-3 w-20 bg-gray-100 rounded"></div>
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-12 bg-gray-200 rounded mb-2"></div>
          <div className="h-2 w-full bg-gray-100 rounded-full mt-2"></div>
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-20 bg-gray-200 rounded mb-2"></div>
          <div className="h-3 w-12 bg-gray-100 rounded"></div>
        </td>
        <td className="px-6 py-4">
           <div className="h-6 w-20 bg-gray-100 rounded-md"></div>
        </td>
        <td className="px-6 py-4 text-right">
          <div className="flex items-center justify-end gap-2">
            <div className="w-8 h-8 rounded-md bg-gray-100"></div>
            <div className="w-8 h-8 rounded-md bg-gray-100"></div>
          </div>
        </td>
      </tr>
    ));
  };

  return (
    <div className="p-8 lg:p-10 min-h-full flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Mes Événements</h1>
            <p className="text-sm text-gray-400 mt-1">Gérez et suivez les performances de vos événements.</p>
          </div>
          <div className="flex items-center gap-3">
            <form onSubmit={(e) => { e.preventDefault(); setCurrentPage(1); setSearch(searchInput); }} className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (e.target.value === '') { setSearch(''); setCurrentPage(1); }
                }}
                placeholder="Rechercher..."
                className="pl-9 pr-8 py-2.5 bg-white border border-gray-200 text-sm font-medium text-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] transition-all w-64 shadow-sm"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => { setSearchInput(''); setSearch(''); setCurrentPage(1); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>
            <button 
              onClick={() => navigate('/organisateur/create')}
              className="px-4 py-2.5 bg-[#0088FF] text-white text-sm font-semibold rounded-xl hover:bg-[#0077EE] transition-all duration-200 shadow-lg shadow-[#0088FF]/20"
            >
              Créer
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center border-b border-gray-200 mb-6 w-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`pb-3 px-4 text-sm font-bold transition-all border-b-2 -mb-[1px] ${
                activeTab === tab.id 
                  ? 'border-[#0088FF] text-[#0088FF]' 
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Table Container */}
        <div className="bg-white border rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden w-full mb-8">
          <div className="overflow-x-auto flex-1">
            <table className="w-full whitespace-nowrap">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-left">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Événement</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date & Heure</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Ventes</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Revenu</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Statut</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? renderSkeletons() : (
                  data.events.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                           <Calendar className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800">Aucun événement trouvé</h3>
                        <p className="text-xs text-gray-400 mt-1">Vous n'avez aucun événement pour ce statut.</p>
                      </td>
                    </tr>
                  ) : (
                    data.events.map((event) => {
                      const fillPercent = Math.min(100, Math.round((event.participants_count / event.capacity) * 100));
                      return (
                        <tr key={event.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <img src={event.thumbnail} alt={event.name} className="w-12 h-12 rounded-lg object-cover border border-gray-100 shrink-0" />
                              <div className="max-w-[250px]">
                                <div className="text-[13px] font-bold text-slate-900 tracking-tight truncate">{event.name}</div>
                                <div className="text-[11px] font-medium text-gray-500 mt-0.5 flex items-center gap-1.5 truncate">
                                  <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                                  {event.location}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-[13px] font-bold text-slate-800">{event.date}</div>
                            <div className="text-[11px] font-medium text-gray-500 mt-0.5 flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-gray-400 shrink-0" />
                              {event.time}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[13px] font-bold text-slate-800">{event.participants_count}</span>
                              <span className="text-[11px] font-medium text-gray-400">/ {event.capacity}</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${event.is_sold_out ? 'bg-[#10B981]' : 'bg-[#0088FF]'}`}
                                style={{ width: `${fillPercent}%` }}
                              ></div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-[13px] font-bold text-slate-800">
                              {(event.revenue || 0).toLocaleString()} MAD
                            </div>
                            <div className="text-[11px] font-bold text-emerald-500 mt-0.5 mt-0.5">
                              {event.is_sold_out ? 'Sold Out 🚀' : `↑ ${event.revenue_change}`}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span 
                              className="text-[10px] font-bold px-2.5 py-1 flex items-center gap-1.5 rounded-md tracking-wide w-fit" 
                              style={{ color: event.status_color, backgroundColor: `${event.status_color}15` }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: event.status_color }}></span>
                              {event.status_label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => handleEdit(event)}
                                className="p-2 text-gray-400 hover:text-[#0088FF] hover:bg-[#0088FF]/10 rounded-lg transition-colors" 
                                title="Modifier"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => openDeleteModal(event)}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" 
                                title="Supprimer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {data?.meta?.last_page > 1 && (
            <div className="border-t border-gray-100 p-4 flex items-center justify-between bg-white text-sm">
              <span className="text-gray-500 font-medium">Affichage {data.meta.from} à {data.meta.to} sur {data.meta.total}</span>
              <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  className="p-1.5 text-gray-400 hover:text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 hover:bg-gray-50 rounded-md transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(data.meta.last_page)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-7 h-7 flex items-center justify-center rounded-md font-bold text-xs transition-colors ${
                        currentPage === i + 1 
                          ? 'bg-[#0088FF] text-white' 
                          : 'text-gray-500 hover:bg-gray-100 text-slate-700'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button 
                  disabled={currentPage === data.meta.last_page}
                  onClick={() => setCurrentPage(p => p + 1)}
                  className="p-1.5 text-gray-400 hover:text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 hover:bg-gray-50 rounded-md transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col shadow-sm">
             <div className="text-sm font-bold text-slate-800 mb-1">Événements programmés</div>
             <div className="text-2xl font-bold text-[#0088FF] tracking-tight">{loading ? '-' : data?.stats?.scheduled_events || 0}</div>
             <div className="text-xs text-gray-400 font-medium mt-auto pt-2">Ce mois-ci</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col shadow-sm">
             <div className="text-sm font-bold text-slate-800 mb-1">Revenu total prévisionnel</div>
             <div className="text-2xl font-bold text-emerald-500 tracking-tight">{loading ? '-' : (data?.stats?.projected_revenue || 0).toLocaleString()} <span className="text-sm ml-1">MAD</span></div>
             <div className="text-xs text-gray-400 font-medium mt-auto pt-2">Basé sur les ventes actuelles</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col shadow-sm">
             <div className="text-sm font-bold text-slate-800 mb-1">Billets vendus ce trimestre</div>
             <div className="text-2xl font-bold text-slate-900 tracking-tight">{loading ? '-' : (data?.stats?.tickets_sold_quarter || 0).toLocaleString()}</div>
             <div className="text-xs text-gray-400 font-medium mt-auto pt-2 flex items-center gap-1.5"><span className="text-emerald-500 font-bold">↑ 24%</span> par rapport au T1</div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 sm:p-8">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-5">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Supprimer l'événement</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-8">
                Êtes-vous sûr de vouloir supprimer cet événement ? Cette action est irréversible et effacera toutes les données qui y sont associées.
              </p>
              
              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 w-full">
                <button
                  onClick={() => {
                    setDeleteModalOpen(false);
                    setEventToDelete(null);
                  }}
                  disabled={isDeleting}
                  className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 active:bg-red-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-red-600/20"
                >
                  {isDeleting ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Suppression...
                    </>
                  ) : (
                    "Confirmer"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyEvents;
