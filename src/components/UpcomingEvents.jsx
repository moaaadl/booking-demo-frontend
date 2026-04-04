import React, { useState, useEffect, useMemo, useRef } from "react";
import { MapPin, SlidersHorizontal, Calendar, X, ChevronDown, Star } from "lucide-react";
import { Link } from "react-router-dom";
import httpClient from "@/lib/api";

const FILTER_TABS = ["Tous", "Événements", "Espaces"];

// ─── Skeleton card ──────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="rounded-2xl overflow-hidden bg-white border border-gray-100">
    <div className="relative h-64 bg-gray-100 animate-pulse" />
    <div className="p-4 space-y-2.5 animate-pulse">
      <div className="h-5 bg-gray-100 rounded-lg w-3/4" />
      <div className="h-3.5 bg-gray-50 rounded w-full" />
      <div className="h-3 bg-gray-50 rounded w-1/2" />
    </div>
  </div>
);

const UpcomingEvents = () => {
  const [nextEvent, setNextEvent] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const [activeFilter, setActiveFilter] = useState("Tous");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [toast, setToast] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [freeOnly, setFreeOnly] = useState(false);
  const filterPanelRef = useRef(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!showFilters) return;
    const handler = (e) => {
      if (filterPanelRef.current && !filterPanelRef.current.contains(e.target))
        setShowFilters(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showFilters]);

  const fetchItems = async (page = 1, append = false) => {
    try {
      if (page === 1) setLoading(true);
      else setLoadingMore(true);

      let events = [];
      try {
        const eventsRes = await httpClient.get(`/events?page=${page}`);
        const rawEvents = eventsRes.data.data || [];
        events = rawEvents.map((e) => {
          const eData = e.data || e;
          return { ...eData, _type: "event" };
        });
        setCurrentPage(eventsRes.data.meta?.current_page || 1);
        setLastPage(eventsRes.data.meta?.last_page || 1);
      } catch { /* silent */ }

      let spaces = [];
      if (page === 1) {
        try {
          const spacesRes = await httpClient.get("/spaces");
          const rawSpaces = spacesRes.data.data || [];
          spaces = rawSpaces.map((s) => {
            const sData = s.data || s;
            return { ...sData, _type: "space" };
          });
        } catch { spaces = []; }
      }

      const newItems = [...events, ...spaces];
      setItems((prev) => (append ? [...prev, ...newItems] : newItems));
    } catch {
      setToast({ message: "Impossible de charger certains résultats." });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchItems(1);
    const token =
      localStorage.getItem("eventefy_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("authToken");
    if (token) {
      httpClient.get("/user/next-event").then((res) => {
        if (res.data) setNextEvent(res.data);
      }).catch(() => {});
    }
  }, []);

  const handleLoadMore = async () => {
    if (visibleCount < filteredItems.length) {
      setVisibleCount((p) => p + 6);
    } else if (currentPage < lastPage) {
      await fetchItems(currentPage + 1, true);
      setVisibleCount((p) => p + 6);
    }
  };

  const formatDate = (ds) =>
    new Date(ds).toLocaleDateString("fr-FR", { day: "2-digit", month: "long" });

  const getItemPrice = (item) =>
    parseFloat(item.price || item.price_per_day || item.price_per_hour || 0) || 0;

  const formatPrice = (item) => {
    const price = getItemPrice(item);
    if (price === 0) return "Gratuit";
    if (item._type === "event") return `MAD ${Math.round(price)}`;
    const unit = item.price_unit || item.pricing_type || (item.price_per_day ? "Jour" : "Heure");
    return `MAD ${Math.round(price)} / ${unit}`;
  };

  const getTypeLabel = (item) => {
    if (item._type === "event") return "ÉVÉNEMENT";
    return String(item.type || "ESPACE").toUpperCase();
  };

  const availableCities = useMemo(() => {
    const s = new Set();
    items.forEach((i) => { const c = i.city || i.venue || ""; if (c) s.add(c); });
    return Array.from(s).sort();
  }, [items]);

  const activeFilterCount = [selectedCity, sortBy !== "default", freeOnly].filter(Boolean).length;

  const clearAllFilters = () => { setSelectedCity(""); setSortBy("default"); setFreeOnly(false); };

  const filteredItems = useMemo(() => {
    let result = items.filter((item) => {
      if (activeFilter === "Événements") return item._type === "event";
      if (activeFilter === "Espaces") return item._type === "space";
      return true;
    });
    if (selectedCity)
      result = result.filter((i) => (i.city || i.venue || "") === selectedCity);
    if (freeOnly) result = result.filter((i) => getItemPrice(i) === 0);
    if (sortBy === "price-asc") result = [...result].sort((a, b) => getItemPrice(a) - getItemPrice(b));
    else if (sortBy === "price-desc") result = [...result].sort((a, b) => getItemPrice(b) - getItemPrice(a));
    else if (sortBy === "date")
      result = [...result].sort((a, b) => new Date(a.date || a.start_date || "9999") - new Date(b.date || b.start_date || "9999"));
    return result;
  }, [items, activeFilter, selectedCity, sortBy, freeOnly]);

  const visibleItems = filteredItems.slice(0, visibleCount);

  // Pick the best featured event (first event item)
  const featuredEvent = items.find((i) => i._type === "event");

  return (
    <div className="bg-white min-h-screen">
      {/* Toast */}
      {toast && (
        <div className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
          style={{ animation: "slideInRight 0.35s cubic-bezier(0.16,1,0.3,1)" }}>
          {toast.message}
        </div>
      )}

      {/* ── Hero banner ──────────────────────────────────────────────────── */}
      {(nextEvent || featuredEvent) && !loading && (() => {
        const ev = nextEvent
          ? {
              isPersonal: true,
              title: nextEvent.title,
              date: `${nextEvent.date}, ${nextEvent.time}`,
              seats: `${nextEvent.nb_tickets} billet${nextEvent.nb_tickets > 1 ? 's' : ''}`,
              price: null,
              image: nextEvent.image,
              id: nextEvent.event_id,
              reference: nextEvent.reference,
            }
          : {
              isPersonal: false,
              title: featuredEvent.title || featuredEvent.name,
              date: featuredEvent.date ? formatDate(featuredEvent.date) + (featuredEvent.time ? `, ${featuredEvent.time}` : '') : null,
              seats: featuredEvent.remaining_seats != null ? `${featuredEvent.remaining_seats} places restantes` : null,
              price: getItemPrice(featuredEvent),
              image: featuredEvent.cover_image,
              id: featuredEvent.id,
            };

        return (
          <div className="relative w-full h-48 sm:h-56 overflow-hidden">
            {/* Background image */}
            {ev.image ? (
              <img src={ev.image} alt={ev.title} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-r from-slate-800 to-slate-700" />
            )}
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/20" />

            {/* Content */}
            <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between gap-6">
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-2">
                  {ev.isPersonal ? 'Votre prochain événement' : 'Prochain événement'}
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-white leading-tight mb-3 line-clamp-2">{ev.title}</h2>
                <div className="flex flex-wrap items-center gap-4">
                  {ev.date && (
                    <span className="flex items-center gap-1.5 text-[13px] text-white/80 font-medium">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      {ev.date}
                    </span>
                  )}
                  {ev.seats && (
                    <span className="flex items-center gap-1.5 text-[13px] text-white/80 font-medium">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z"/>
                      </svg>
                      {ev.seats}
                    </span>
                  )}
                </div>
              </div>
              <div className="shrink-0">
                {ev.isPersonal ? (
                  <Link to="/mes-reservations"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 rounded-xl text-[13px] font-bold hover:bg-gray-100 transition-colors shadow-lg">
                    Voir mon billet
                  </Link>
                ) : (
                  <Link to={`/events/${ev.id}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 rounded-xl text-[13px] font-bold hover:bg-gray-100 transition-colors shadow-lg">
                    {ev.price > 0 ? `Réserver MAD ${Math.round(ev.price)}` : 'Voir l\'événement'}
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Discover section ──────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">

        {/* Section heading */}
        <h1 className="text-[2rem] sm:text-[2.5rem] font-black text-slate-900 tracking-tight mb-8">Découvrir</h1>

        {/* Filter tabs + advanced filters */}
        <div className="flex items-center justify-between mb-8 gap-4">
          {/* Pill tabs */}
          <div className="flex items-center gap-2 flex-wrap">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveFilter(tab); setVisibleCount(6); }}
                className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 border ${
                  activeFilter === tab
                    ? "bg-[#0066CC] text-white border-[#0066CC]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:text-gray-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Advanced filters */}
          <div className="relative shrink-0" ref={filterPanelRef}>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-semibold border transition-all ${
                showFilters || activeFilterCount > 0
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filtres avancés
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 bg-white text-slate-900 text-[9px] font-black rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className={`absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-gray-100 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.15)] z-50 overflow-hidden transition-all duration-200 origin-top-right ${
              showFilters ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
            }`}>
              <div className="p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900">Filtres avancés</h3>
                  {activeFilterCount > 0 && (
                    <button onClick={clearAllFilters} className="text-[11px] font-semibold text-red-500 hover:text-red-600">
                      Tout effacer
                    </button>
                  )}
                </div>
                {/* City */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Ville</label>
                  <div className="relative">
                    <select value={selectedCity} onChange={(e) => { setSelectedCity(e.target.value); setVisibleCount(6); }}
                      className="w-full h-10 px-3 pr-8 bg-gray-50 border border-gray-100 rounded-xl text-[13px] font-medium text-gray-700 focus:outline-none appearance-none cursor-pointer">
                      <option value="">Toutes les villes</option>
                      {availableCities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                {/* Sort */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Trier par</label>
                  <div className="relative">
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                      className="w-full h-10 px-3 pr-8 bg-gray-50 border border-gray-100 rounded-xl text-[13px] font-medium text-gray-700 focus:outline-none appearance-none cursor-pointer">
                      <option value="default">Par défaut</option>
                      <option value="price-asc">Prix croissant</option>
                      <option value="price-desc">Prix décroissant</option>
                      <option value="date">Date (plus proche)</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                {/* Free only */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-semibold text-gray-700">Gratuit uniquement</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">Résultats gratuits seulement</p>
                  </div>
                  <button type="button" onClick={() => { setFreeOnly(!freeOnly); setVisibleCount(6); }}
                    className={`relative w-10 h-[22px] rounded-full transition-colors ${freeOnly ? "bg-[#0066CC]" : "bg-gray-200"}`}>
                    <span className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-sm transition-all ${freeOnly ? "left-5" : "left-[3px]"}`} />
                  </button>
                </div>
              </div>
              <div className="px-5 py-3 bg-gray-50 border-t border-gray-100">
                <p className="text-[11px] text-gray-400 text-center font-medium">
                  {filteredItems.length} résultat{filteredItems.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {activeFilterCount > 0 && !loading && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {selectedCity && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-[12px] font-semibold rounded-full">
                <MapPin className="w-3 h-3" />{selectedCity}
                <button onClick={() => setSelectedCity("")}><X className="w-3 h-3" /></button>
              </span>
            )}
            {sortBy !== "default" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 text-[12px] font-semibold rounded-full">
                {sortBy === "price-asc" && "Prix ↑"}{sortBy === "price-desc" && "Prix ↓"}{sortBy === "date" && "Date ↑"}
                <button onClick={() => setSortBy("default")}><X className="w-3 h-3" /></button>
              </span>
            )}
            {freeOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-[12px] font-semibold rounded-full">
                Gratuit<button onClick={() => setFreeOnly(false)}><X className="w-3 h-3 ml-0.5" /></button>
              </span>
            )}
          </div>
        )}

        {/* ── Card grid ─────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : visibleItems.length > 0
              ? visibleItems.map((item, idx) => {
                  const imgSrc =
                    item._type === "space" && item.photos?.length > 0
                      ? item.photos[0]
                      : item.cover_image ||
                        "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=800";
                  const isSpace = item._type === "space";
                  const cityLine = item.city || item.address || "Maroc";
                  const dateLine = isSpace
                    ? (item.availability || item.status || "DISPONIBLE").toUpperCase()
                    : item.date
                    ? formatDate(item.date)
                    : null;

                  return (
                    <Link
                      key={`${item._type}-${item.id}`}
                      to={isSpace ? `/spaces/${item.id}` : `/events/${item.id}`}
                      className="group flex flex-col bg-white rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      {/* Image area */}
                      <div className="relative h-64 overflow-hidden bg-gray-100">
                        <img
                          src={imgSrc}
                          alt={item.title || item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        {/* Top-left type badge */}
                        <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/50 backdrop-blur-sm rounded-md text-[10px] font-black tracking-widest text-white uppercase">
                          {getTypeLabel(item)}
                        </div>
                        {/* Bottom-left price badge */}
                        <div className={`absolute bottom-3 left-3 px-3 py-1.5 rounded-lg text-[12px] font-black ${
                          getItemPrice(item) === 0
                            ? "bg-emerald-500 text-white"
                            : "bg-[#0066CC] text-white"
                        }`}>
                          {formatPrice(item)}
                        </div>
                      </div>

                      {/* Text content */}
                      <div className="p-4">
                        <h3 className="text-[15px] font-bold text-slate-900 leading-snug mb-1 line-clamp-2">
                          {item.title || item.name}
                        </h3>
                        {/* Rating (if any) */}
                        {!isSpace && item.avg_rating > 0 && (
                          <div className="flex items-center gap-1.5 mb-2">
                            <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                            <span className="text-[12px] font-bold text-gray-700">{item.avg_rating}</span>
                            <span className="text-[12px] text-gray-400">({item.review_count} avis)</span>
                          </div>
                        )}
                        {item.description && (
                          <p className="text-[12px] text-gray-400 leading-relaxed line-clamp-2 mb-2">
                            {item.description}
                          </p>
                        )}
                        <div className="flex items-center gap-1.5 mt-2">
                          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                            {cityLine}
                          </span>
                          {dateLine && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-gray-300" />
                              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                                {dateLine}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })
              : (
                <div className="col-span-full py-20 text-center text-gray-400 text-sm">
                  Aucun résultat trouvé.
                </div>
              )
          }
        </div>

        {/* Load more */}
        {!loading && (visibleCount < filteredItems.length || currentPage < lastPage) && (
          <div className="flex justify-center mt-12">
            <button onClick={handleLoadMore} disabled={loadingMore}
              className="px-8 py-3 bg-slate-900 text-white rounded-full text-[13px] font-semibold hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              {loadingMore
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Chargement...</>
                : "Afficher plus"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpcomingEvents;
