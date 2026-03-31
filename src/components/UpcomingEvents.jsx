import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  MapPin,
  SlidersHorizontal,
  Calendar,
  X,
  ChevronDown,
} from "lucide-react";
import { Link } from "react-router-dom";
import httpClient from "@/lib/api";

const XIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#F87171"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const FILTER_TABS = ["Tous", "Événements", "Espaces de travail"];

const SkeletonCard = ({ index }) => (
  <div
    className="rounded-xl bg-white overflow-hidden border border-gray-100/80 flex flex-col"
    style={{ animationDelay: `${index * 80}ms` }}
  >
    <div className="relative h-52 bg-gray-100/70 overflow-hidden">
      <div className="skeleton-shimmer" />
    </div>
    <div className="p-4 flex flex-col flex-1 gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2.5">
          <div className="h-4 bg-gray-100/70 rounded-md w-[80%] relative overflow-hidden">
            <div className="skeleton-shimmer" />
          </div>
          <div className="h-4 bg-gray-100/70 rounded-md w-[50%] relative overflow-hidden">
            <div className="skeleton-shimmer" />
          </div>
        </div>
        <div className="h-6 w-16 bg-gray-100/70 rounded-full shrink-0 relative overflow-hidden">
          <div className="skeleton-shimmer" />
        </div>
      </div>
      <div className="mt-auto space-y-2.5 pt-2">
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 bg-gray-100/70 rounded-full relative overflow-hidden">
            <div className="skeleton-shimmer" />
          </div>
          <div className="h-3 bg-gray-100/70 rounded-md w-24 relative overflow-hidden">
            <div className="skeleton-shimmer" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 bg-gray-100/70 rounded-full relative overflow-hidden">
            <div className="skeleton-shimmer" />
          </div>
          <div className="h-3 bg-gray-100/70 rounded-md w-32 relative overflow-hidden">
            <div className="skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

const UpcomingEvents = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);

  const [activeFilter, setActiveFilter] = useState("Tous");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [toast, setToast] = useState(null);

  // Filter panel state
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [freeOnly, setFreeOnly] = useState(false);
  const filterPanelRef = useRef(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Close filter panel when clicking outside
  useEffect(() => {
    if (!showFilters) return;
    const handleClick = (e) => {
      if (
        filterPanelRef.current &&
        !filterPanelRef.current.contains(e.target)
      ) {
        setShowFilters(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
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
      } catch {
        // silently fall through
      }

      let spaces = [];
      if (page === 1) {
        try {
          const spacesRes = await httpClient.get("/spaces");
          const rawSpaces = spacesRes.data.data || [];
          spaces = rawSpaces.map((s) => {
            const sData = s.data || s;
            return { ...sData, _type: "space" };
          });
        } catch {
          spaces = [];
        }
      }

      const newItems = [...events, ...spaces];
      setItems((prev) => (append ? [...prev, ...newItems] : newItems));
    } catch {
      setToast({
        type: "error",
        message: "Impossible de charger certains résultats.",
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchItems(1);
  }, []);

  const handleLoadMore = async () => {
    if (visibleCount < filteredItems.length) {
      setVisibleCount((prev) => prev + 6);
    } else if (currentPage < lastPage) {
      await fetchItems(currentPage + 1, true);
      setVisibleCount((prev) => prev + 6);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
    });
  };

  const getItemPrice = (item) => {
    const rawPrice =
      item.price || item.price_per_day || item.price_per_hour || 0;
    return parseFloat(rawPrice) || 0;
  };

  const formatPrice = (item) => {
    const price = getItemPrice(item);
    if (price === 0) return "Gratuit";

    if (item._type === "event") {
      return `${Math.round(price)} MAD`;
    } else {
      const unit =
        item.price_unit ||
        item.pricing_type ||
        (item.price_per_day ? "jour" : "heure");
      return `${Math.round(price)} MAD/${unit}`;
    }
  };

  const getTypeLabel = (item) => {
    if (item._type === "event") return "ÉVÉNEMENT";
    const t = String(item.type || "").toLowerCase();
    if (t.includes("workspace") || t.includes("espace") || t === "space")
      return "ESPACE";
    if (t.includes("studio") || t.includes("chambre")) return "STUDIO";
    if (
      t.includes("conference") ||
      t.includes("conférence") ||
      t === "salle de conférence"
    )
      return "CONFÉRENCE";
    return t ? t.toUpperCase() : "ESPACE";
  };

  const getPriceBadgeClasses = (item) => {
    const price = getItemPrice(item);
    if (price === 0) {
      return "bg-emerald-50 text-emerald-700";
    }
    return "bg-blue-50 text-blue-700";
  };

  // Extract unique cities from items
  const availableCities = useMemo(() => {
    const cities = new Set();
    items.forEach((item) => {
      const city = item.city || item.venue || "";
      if (city) cities.add(city);
    });
    return Array.from(cities).sort();
  }, [items]);

  const activeFilterCount = [
    selectedCity,
    sortBy !== "default",
    freeOnly,
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setSelectedCity("");
    setSortBy("default");
    setFreeOnly(false);
  };

  const filteredItems = useMemo(() => {
    let result = items.filter((item) => {
      if (activeFilter === "Événements") return item._type === "event";
      if (activeFilter === "Espaces de travail") return item._type === "space";
      return true;
    });

    // City filter
    if (selectedCity) {
      result = result.filter((item) => {
        const city = item.city || item.venue || "";
        return city === selectedCity;
      });
    }

    // Free-only filter
    if (freeOnly) {
      result = result.filter((item) => getItemPrice(item) === 0);
    }

    // Sorting
    if (sortBy === "price-asc") {
      result = [...result].sort((a, b) => getItemPrice(a) - getItemPrice(b));
    } else if (sortBy === "price-desc") {
      result = [...result].sort((a, b) => getItemPrice(b) - getItemPrice(a));
    } else if (sortBy === "date") {
      result = [...result].sort((a, b) => {
        const dateA = new Date(a.date || a.start_date || "9999");
        const dateB = new Date(b.date || b.start_date || "9999");
        return dateA - dateB;
      });
    }

    return result;
  }, [items, activeFilter, selectedCity, sortBy, freeOnly]);

  const visibleItems = filteredItems.slice(0, visibleCount);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
          style={{
            animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <XIcon />
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-[2.5rem] font-extrabold text-gray-900 leading-tight tracking-tight mb-3">
          Découvrez des événements et des espaces
        </h1>
        <p className="text-[15px] text-gray-400">
          Réservez votre prochain moment ou votre prochain espace de travail.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between mb-10 border-b border-gray-100">
        <div className="flex items-center gap-0 -mb-px overflow-x-auto">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveFilter(tab);
                setVisibleCount(6);
              }}
              className={`relative whitespace-nowrap px-4 py-3 text-[13px] font-medium transition-colors duration-200 ${
                activeFilter === tab
                  ? "text-gray-900"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {tab}
              {activeFilter === tab && (
                <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-gray-900 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Filtres Button */}
        <div className="relative" ref={filterPanelRef}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-lg transition-all duration-200 shrink-0 ml-4 ${
              showFilters || activeFilterCount > 0
                ? "text-blue-600 bg-blue-50 border border-blue-100"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtres
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`}
            />
          </button>

          {/* Filter Panel Dropdown */}
          <div
            className={`absolute right-0 top-full mt-2 w-[340px] bg-white rounded-2xl border border-gray-100 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.12)] z-50 overflow-hidden transition-all duration-300 origin-top-right ${
              showFilters
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
            }`}
          >
            <div className="p-5 space-y-5">
              {/* Panel header */}
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">
                  Filtres avancés
                </h3>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-[11px] font-semibold text-red-500 hover:text-red-600 transition-colors"
                  >
                    Tout effacer
                  </button>
                )}
              </div>

              {/* City filter */}
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Ville
                </label>
                <div className="relative">
                  <select
                    value={selectedCity}
                    onChange={(e) => {
                      setSelectedCity(e.target.value);
                      setVisibleCount(6);
                    }}
                    className="w-full h-10 px-3 pr-8 bg-gray-50 border border-gray-100 rounded-xl text-[13px] font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 appearance-none transition-all cursor-pointer"
                  >
                    <option value="">Toutes les villes</option>
                    {availableCities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Trier par
                </label>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full h-10 px-3 pr-8 bg-gray-50 border border-gray-100 rounded-xl text-[13px] font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 appearance-none transition-all cursor-pointer"
                  >
                    <option value="default">Par défaut</option>
                    <option value="price-asc">Prix croissant</option>
                    <option value="price-desc">Prix décroissant</option>
                    <option value="date">Date (plus proche)</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Free only toggle */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <p className="text-[13px] font-semibold text-gray-700">
                    Gratuit uniquement
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Afficher seulement les résultats gratuits
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFreeOnly(!freeOnly);
                    setVisibleCount(6);
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                    freeOnly ? "bg-blue-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${
                      freeOnly ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Panel footer */}
            <div className="px-5 py-3 bg-gray-50/50 border-t border-gray-100">
              <p className="text-[11px] text-gray-400 text-center font-medium">
                {filteredItems.length} résultat
                {filteredItems.length !== 1 ? "s" : ""} trouvé
                {filteredItems.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && !loading && (
        <div className="flex flex-wrap items-center gap-2 mb-6 card-fade-in">
          {selectedCity && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-[12px] font-semibold rounded-full">
              <MapPin className="w-3 h-3" />
              {selectedCity}
              <button
                onClick={() => setSelectedCity("")}
                className="ml-0.5 hover:text-blue-900 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {sortBy !== "default" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 text-[12px] font-semibold rounded-full">
              {sortBy === "price-asc" && "Prix ↑"}
              {sortBy === "price-desc" && "Prix ↓"}
              {sortBy === "date" && "Date ↑"}
              <button
                onClick={() => setSortBy("default")}
                className="ml-0.5 hover:text-purple-900 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {freeOnly && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-[12px] font-semibold rounded-full">
              Gratuit
              <button
                onClick={() => setFreeOnly(false)}
                className="ml-0.5 hover:text-emerald-900 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Skeleton Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} index={i} />
          ))}
        </div>
      )}

      {/* Cards Grid */}
      {!loading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleItems.length > 0 ? (
              visibleItems.map((item, index) => (
                <Link
                  key={`${item._type}-${item.id}`}
                  to={
                    item._type === "event"
                      ? `/events/${item.id}`
                      : `/spaces/${item.id}`
                  }
                  className="group rounded-xl bg-white overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer border border-gray-100/80 card-fade-in"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-gray-100">
                    <img
                      src={
                        item._type === "space" && item.photos?.length > 0
                          ? item.photos[0]
                          : item.cover_image ||
                            "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=800"
                      }
                      alt={item.title || item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    {/* Category Badge */}
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider text-gray-800 uppercase">
                      {getTypeLabel(item)}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 flex flex-col flex-1">
                    {/* Title + Price Row */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <h3 className="text-[15px] font-bold text-gray-900 line-clamp-2 leading-snug flex-1">
                        {item.title || item.name}
                      </h3>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${getPriceBadgeClasses(item)}`}
                      >
                        {formatPrice(item)}
                      </span>
                    </div>

                    {/* Date + City */}
                    <div className="mt-auto flex flex-col gap-1.5">
                      {item._type === "event" ? (
                        <>
                          {(item.date || item.start_date) && (
                            <div className="flex items-center text-gray-500 font-medium mb-0.5">
                              <Calendar className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
                              <span className="text-[12px]">
                                {formatDate(item.date || item.start_date)}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center text-gray-400">
                            <MapPin className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
                            <span className="text-[12px] font-medium line-clamp-1">
                              {item.venue ||
                                item.address ||
                                item.city ||
                                "Maroc"}
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center text-gray-400 mb-1">
                            <MapPin className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
                            <span className="text-[12.5px] font-medium line-clamp-1">
                              {item.city || item.address || "Maroc"}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-16 text-gray-400 text-sm card-fade-in">
                Aucun résultat trouvé.
              </div>
            )}
          </div>

          {/* Load More Button */}
          {(visibleCount < filteredItems.length || currentPage < lastPage) && (
            <div className="flex justify-center mt-12">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="px-8 py-3 border border-gray-200 rounded-full text-[13px] font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingMore ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-gray-700"></span>
                    Chargement...
                  </span>
                ) : (
                  "Afficher plus de résultats"
                )}
              </button>
            </div>
          )}

          {/* End of results */}
          {visibleCount >= filteredItems.length &&
            currentPage >= lastPage &&
            filteredItems.length > 0 && (
              <div className="flex justify-center mt-12">
                <button
                  disabled
                  className="px-8 py-3 border border-gray-200 rounded-full text-[13px] font-medium text-gray-300 cursor-default"
                >
                  Fin des résultats
                </button>
              </div>
            )}
        </>
      )}
    </section>
  );
};

export default UpcomingEvents;
