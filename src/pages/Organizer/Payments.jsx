import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronLeft, ChevronRight, X, SlidersHorizontal, ChevronDown, CreditCard } from 'lucide-react';
import api from '@/lib/api';

const STATUS_CONFIG = {
  en_attente: { label: 'En attente', color: '#F59E0B', bg: '#FEF3C7' },
  complete:   { label: 'Complété',   color: '#10B981', bg: '#D1FAE5' },
  confirme:   { label: 'Confirmé',   color: '#10B981', bg: '#D1FAE5' },
  annule:     { label: 'Annulé',     color: '#EF4444', bg: '#FEE2E2' },
  rembourse:  { label: 'Remboursé',  color: '#6B7280', bg: '#F3F4F6' },
};

const METHOD_LABELS = {
  carte:    'Carte bancaire',
  paypal:   'PayPal',
  virement: 'Virement',
  especes:  'Espèces',
};

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    if (!showFilters) return;
    const handler = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setShowFilters(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showFilters]);

  useEffect(() => {
    let mounted = true;
    const fetch = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: currentPage });
        if (search) params.set('search', search);
        if (statusFilter) params.set('status', statusFilter);
        const res = await api.get(`/organizer/payments?${params}`);
        if (mounted) {
          setPayments(res.data.data || []);
          setMeta(res.data.meta || null);
        }
      } catch {
        // silent
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetch();
    return () => { mounted = false; };
  }, [currentPage, search, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setSearch(searchInput);
  };

  const clearSearch = () => {
    setSearchInput('');
    setSearch('');
    setCurrentPage(1);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setCurrentPage(1);
    setShowFilters(false);
  };

  const activeFilterCount = [statusFilter].filter(Boolean).length;

  const renderSkeletons = () =>
    Array(6).fill(0).map((_, i) => (
      <tr key={i} className="animate-pulse border-b border-gray-100 last:border-0">
        <td className="px-6 py-4"><div className="h-4 w-28 bg-gray-100 rounded" /></td>
        <td className="px-6 py-4">
          <div className="h-4 w-32 bg-gray-100 rounded mb-1.5" />
          <div className="h-3 w-40 bg-gray-50 rounded" />
        </td>
        <td className="px-6 py-4"><div className="h-4 w-36 bg-gray-100 rounded" /></td>
        <td className="px-6 py-4"><div className="h-4 w-12 bg-gray-100 rounded" /></td>
        <td className="px-6 py-4"><div className="h-4 w-20 bg-gray-100 rounded" /></td>
        <td className="px-6 py-4"><div className="h-4 w-24 bg-gray-100 rounded" /></td>
        <td className="px-6 py-4"><div className="h-6 w-20 bg-gray-100 rounded-full" /></td>
      </tr>
    ));

  return (
    <div className="p-8 lg:p-10 min-h-full flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">

        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Historique des paiements</h1>
            <p className="text-sm text-gray-400 mt-1">Toutes les transactions liées à vos événements.</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Référence, acheteur, événement..."
                className="pl-9 pr-8 py-2.5 bg-white border border-gray-200 text-sm font-medium text-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] transition-all w-72 shadow-sm"
              />
              {searchInput && (
                <button type="button" onClick={clearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Filter */}
            <div className="relative" ref={filterRef}>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-all shadow-sm ${
                  activeFilterCount > 0
                    ? 'text-[#0088FF] bg-blue-50 border-blue-100'
                    : 'text-gray-500 bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filtrer
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 bg-[#0088FF] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>

              <div className={`absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl border border-gray-100 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.12)] z-50 overflow-hidden transition-all duration-200 origin-top-right ${
                showFilters ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
              }`}>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Statut</p>
                    {statusFilter && (
                      <button onClick={() => handleStatusChange('')} className="text-[11px] font-semibold text-red-500 hover:text-red-600">
                        Réinitialiser
                      </button>
                    )}
                  </div>
                  <div className="space-y-1">
                    {Object.entries(STATUS_CONFIG).map(([key, { label }]) => (
                      <button
                        key={key}
                        onClick={() => handleStatusChange(key)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                          statusFilter === key ? 'bg-blue-50 text-[#0088FF] font-semibold' : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active chips */}
        {(search || statusFilter) && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {search && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-[12px] font-semibold rounded-full">
                <Search className="w-3 h-3" />
                {search}
                <button onClick={clearSearch} className="ml-0.5 hover:text-blue-900"><X className="w-3 h-3" /></button>
              </span>
            )}
            {statusFilter && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 text-[12px] font-semibold rounded-full">
                {STATUS_CONFIG[statusFilter]?.label || statusFilter}
                <button onClick={() => handleStatusChange('')} className="ml-0.5 hover:text-purple-900"><X className="w-3 h-3" /></button>
              </span>
            )}
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden mb-6">
          <div className="overflow-x-auto flex-1">
            <table className="w-full whitespace-nowrap">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-left">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Référence</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Acheteur</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Événement</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Billets</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Montant</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Méthode</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Statut</th>
                </tr>
              </thead>
              <tbody>
                {loading ? renderSkeletons() : payments.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-16 text-center">
                      <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                        <CreditCard className="w-6 h-6 text-gray-300" />
                      </div>
                      <p className="text-sm font-bold text-slate-800">Aucune transaction trouvée</p>
                      <p className="text-xs text-gray-400 mt-1">Les paiements de vos événements apparaîtront ici.</p>
                    </td>
                  </tr>
                ) : payments.map((p) => {
                  const st = STATUS_CONFIG[p.status] ?? { label: p.status, color: '#6B7280', bg: '#F3F4F6' };
                  return (
                    <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="text-[12px] font-bold text-slate-500 font-mono tracking-wide">{p.reference}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[13px] font-bold text-slate-900">{p.buyer_name}</div>
                        <div className="text-[11px] text-gray-400 font-medium mt-0.5">{p.buyer_email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[13px] font-semibold text-slate-700 max-w-[200px] truncate block">{p.event_name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[13px] font-bold text-slate-800">{p.nb_tickets}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[13px] font-bold text-slate-900">{p.amount.toLocaleString('fr-MA')} MAD</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[12px] font-semibold text-gray-500">
                          {METHOD_LABELS[p.method] ?? p.method ?? '—'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[12px] font-medium text-gray-500">{p.date}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide"
                          style={{ color: st.color, backgroundColor: st.bg }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: st.color }} />
                          {st.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta?.last_page > 1 && (
            <div className="border-t border-gray-100 p-4 flex items-center justify-between bg-white text-sm">
              <span className="text-gray-500 font-medium">
                {meta.from}–{meta.to} sur {meta.total} transactions
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  className="p-1.5 text-gray-400 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 hover:bg-gray-50 rounded-md transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(meta.last_page)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-7 h-7 flex items-center justify-center rounded-md font-bold text-xs transition-colors ${
                        currentPage === i + 1 ? 'bg-[#0088FF] text-white' : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  disabled={currentPage === meta.last_page}
                  onClick={() => setCurrentPage(p => p + 1)}
                  className="p-1.5 text-gray-400 hover:text-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 hover:bg-gray-50 rounded-md transition-all"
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

export default Payments;
