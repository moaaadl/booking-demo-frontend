import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Building2, Users, Pencil, Trash2, ChevronLeft, ChevronRight, AlertTriangle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';

const MySpaces = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState({ spaces: [], meta: null, stats: null });
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const searchDebounceRef = useRef(null);

  // Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [spaceToDelete, setSpaceToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchSpaces = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: currentPage });
        if (search) params.set('search', search);
        const response = await api.get(`/organizer/spaces?${params}`);
        if (isMounted) {
          setData({
            spaces: response.data.data || [],
            meta: response.data.meta || null,
            stats: response.data.stats || null
          });
          setLoading(false);
        }
      } catch (error) {
        console.error("Failed to load spaces", error);
        if (isMounted) setLoading(false);
      }
    };
    fetchSpaces();
    return () => { isMounted = false; };
  }, [currentPage, refreshTrigger, search]);

  const openDeleteModal = (space) => {
    setSpaceToDelete(space);
    setDeleteModalOpen(true);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    if (!spaceToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/organizer/spaces/${spaceToDelete.id}`);
      setDeleteModalOpen(false);
      setSpaceToDelete(null);
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      console.error("Failed to delete space", error);
      const errorMsg = error.response?.data?.message || "Erreur lors de la suppression de l'espace.";
      setDeleteError(errorMsg);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearchInput(value);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setSearch(value);
      setCurrentPage(1);
    }, 300);
  };

  const handleEdit = (space) => {
    navigate(`/organisateur/create-space?edit=${space.id}`, { state: { space } });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-MA', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const getSpaceImage = (space) => {
    if (!space.photos) return 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=400';
    
    try {
      const photos = typeof space.photos === 'string' ? JSON.parse(space.photos) : space.photos;
      if (Array.isArray(photos) && photos.length > 0) {
        return photos[0];
      }
    } catch (e) {
      console.error('Error parsing photos:', e);
    }
    
    return 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=400';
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
          <div className="h-4 w-12 bg-gray-200 rounded"></div>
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
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Mes Espaces</h1>
            <p className="text-sm text-gray-400 mt-1">Gérez vos espaces de location et suivez vos réservations.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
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
            </div>
            <button 
              onClick={() => navigate('/organisateur/create-space')}
              className="px-4 py-2.5 bg-[#0088FF] text-white text-sm font-semibold rounded-xl hover:bg-[#0077EE] transition-all duration-200 shadow-lg shadow-[#0088FF]/20"
            >
              Créer
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        {data.stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Espaces Actifs</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{data.stats.total_spaces}</p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-[#0088FF]" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Réservations</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{data.stats.total_bookings}</p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Revenu Total</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{formatCurrency(data.stats.total_revenue)} MAD</p>
                </div>
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 6v2m0 8v2M9 9.5A2.5 2.5 0 0 1 11.5 7H13a2 2 0 0 1 0 4h-2a2 2 0 0 0 0 4h1.5A2.5 2.5 0 0 0 15 12.5"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Table Container */}
        <div className="bg-white border rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden w-full mb-8">
          <div className="overflow-x-auto flex-1">
            <table className="w-full whitespace-nowrap">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-left">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Espace</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Type & Ville</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Capacité</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Réservations</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Revenu</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? renderSkeletons() : (
                  data.spaces.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                           <Building2 className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800">Aucun espace trouvé</h3>
                        <p className="text-xs text-gray-400 mt-1">Créez votre premier espace de location.</p>
                      </td>
                    </tr>
                  ) : (
                    data.spaces.map((space) => {
                      return (
                        <tr key={space.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <img 
                                src={getSpaceImage(space)} 
                                alt={space.title} 
                                className="w-12 h-12 rounded-lg object-cover border border-gray-100 shrink-0" 
                              />
                              <div className="max-w-[250px]">
                                <div className="text-[13px] font-bold text-slate-900 tracking-tight truncate">{space.title}</div>
                                <div className="text-[11px] font-medium text-gray-500 mt-0.5 flex items-center gap-1.5 truncate">
                                  <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                                  {space.adresse}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-[13px] font-bold text-slate-800 capitalize">{space.type}</div>
                            <div className="text-[11px] font-medium text-gray-500 mt-0.5">
                              {space.city}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-[13px] font-bold text-slate-800 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-gray-400" />
                              {space.capacite}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-[13px] font-bold text-slate-800">
                              {space.bookings_count || 0}
                            </div>
                            <div className="text-[11px] font-medium text-gray-500 mt-0.5">
                              réservations
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-[13px] font-bold text-slate-800">
                              {formatCurrency(space.revenue || 0)} MAD
                            </div>
                            <div className="text-[11px] font-medium text-emerald-500 mt-0.5">
                              {space.price_per_day} MAD/jour
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleEdit(space)}
                                className="w-8 h-8 rounded-md bg-blue-50 hover:bg-blue-100 text-[#0088FF] flex items-center justify-center transition-colors"
                                title="Modifier"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => openDeleteModal(space)}
                                className="w-8 h-8 rounded-md bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors"
                                title="Supprimer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
          {data.meta && data.meta.last_page > 1 && (
            <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between bg-gray-50/30">
              <div className="text-xs text-gray-400 font-medium">
                Page {data.meta.current_page} sur {data.meta.last_page}
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={data.meta.current_page === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  className="w-8 h-8 rounded-md border border-gray-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-700" />
                </button>
                <button
                  disabled={data.meta.current_page === data.meta.last_page}
                  onClick={() => setCurrentPage(p => p + 1)}
                  className="w-8 h-8 rounded-md border border-gray-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-slate-700" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 text-center mb-2">Supprimer l'espace</h3>
              <p className="text-sm text-gray-500 text-center mb-6">
                Êtes-vous sûr de vouloir supprimer <span className="font-semibold text-slate-900">{spaceToDelete?.title}</span> ? Cette action est irréversible.
              </p>
              
              {deleteError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-xs text-red-700 font-medium">{deleteError}</p>
                </div>
              )}
              
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setDeleteModalOpen(false);
                    setSpaceToDelete(null);
                    setDeleteError(null);
                  }}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-slate-700 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Suppression...
                    </>
                  ) : (
                    'Supprimer'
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

export default MySpaces;
