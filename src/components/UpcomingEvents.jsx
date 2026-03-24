import React, { useState, useEffect } from "react";
import { MapPin, SlidersHorizontal, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const FILTER_TABS = [
  "Tous",
  "Événements",
  "Espaces de travail",
  "Chambres & Studios",
  "Salles de conférence",
];

const UpcomingEvents = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);

  const [activeFilter, setActiveFilter] = useState("Tous");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchItems = async (page = 1, append = false) => {
    try {
      if (page === 1) setLoading(true);
      else setLoadingMore(true);

      let events = [];
      try {
        const eventsRes = await axios.get(
          `http://127.0.0.1:8000/api/events?page=${page}`
        );
        const rawEvents = eventsRes.data.data || [];
        events = rawEvents.map((e) => {
          const eData = e.data || e;
          return { ...eData, _type: "event" };
        });
        setCurrentPage(eventsRes.data.meta?.current_page || 1);
        setLastPage(eventsRes.data.meta?.last_page || 1);
      } catch (err) {
        console.error("Events fetch error:", err);
      }

      let spaces = [];
      if (page === 1) {
        try {
          const spacesRes = await axios.get("http://127.0.0.1:8000/api/spaces");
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
    } catch (err) {
      console.error(err);
      setToast({ type: "error", message: "Impossible de charger certains résultats." });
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
      setVisibleCount(prev => prev + 6);
    } else if (currentPage < lastPage) {
      await fetchItems(currentPage + 1, true);
      setVisibleCount(prev => prev + 6);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
    });
  };

  const formatPrice = (item) => {
    const rawPrice = item.price || item.price_per_day || item.price_per_hour || 0;
    const price = parseFloat(rawPrice);
    if (isNaN(price) || price === 0) return "Gratuit";

    if (item._type === "event") {
      return `${Math.round(price)} MAD`;
    } else {
      const unit = item.price_unit || item.pricing_type || (item.price_per_day ? "jour" : "heure");
      return `${Math.round(price)} MAD/${unit}`;
    }
  };

  const getTypeLabel = (item) => {
    if (item._type === "event") return "ÉVÉNEMENT";
    const t = String(item.type || "").toLowerCase();
    if (t.includes("workspace") || t.includes("espace") || t === "space" || t.includes("coworking"))
      return "ESPACE";
    if (t.includes("studio") || t.includes("chambre") || t.includes("villa") || t.includes("rooftop")) return "STUDIO";
    if (
      t.includes("conference") ||
      t.includes("conférence") ||
      t.includes("salle de conférence") ||
      t.includes("formation")
    )
      return "CONFÉRENCE";
    return t ? t.toUpperCase() : "ESPACE";
  };

  const getPriceBadgeClasses = (item) => {
    const rawPrice = item.price || item.price_per_day || item.price_per_hour || 0;
    const price = parseFloat(rawPrice);
    if (isNaN(price) || price === 0) {
      return "bg-emerald-50 text-emerald-700";
    }
    return "bg-blue-50 text-blue-700";
  };

  const filteredItems = items.filter((item) => {
    if (activeFilter === "Tous") return true;
    if (activeFilter === "Événements") return item._type === "event";
    if (activeFilter === "Espaces de travail") return item._type === "space" && getTypeLabel(item) === "ESPACE";
    if (activeFilter === "Chambres & Studios") return item._type === "space" && getTypeLabel(item) === "STUDIO";
    if (activeFilter === "Salles de conférence") return item._type === "space" && getTypeLabel(item) === "CONFÉRENCE";
    return true;
  });

  const visibleItems = filteredItems.slice(0, visibleCount);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
          style={{ animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)" }}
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
              onClick={() => { setActiveFilter(tab); setVisibleCount(6); }}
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

        <button className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200 shrink-0 ml-4">
          <SlidersHorizontal className="w-4 h-4" />
          Filtres
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-gray-200 border-t-gray-900"></div>
        </div>
      )}

      {/* Cards Grid */}
      {!loading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleItems.length > 0 ? (
              visibleItems.map((item) => (
                <Link
                  key={item.id}
                  to={item._type === "event" ? `/events/${item.id}` : `/spaces/${item.id}`}
                  className="group rounded-xl bg-white overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer border border-gray-100/80"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-gray-100">
                    <img
                      src={
                        (item._type === "space" && item.photos?.length > 0)
                          ? item.photos[0]
                          : item.cover_image || "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=800"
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
                              <span className="text-[12px]">{formatDate(item.date || item.start_date)}</span>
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
              <div className="col-span-full text-center py-16 text-gray-400 text-sm">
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

          {/* Always show button when exhausted */}
          {visibleCount >= filteredItems.length && currentPage >= lastPage && filteredItems.length > 0 && (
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
