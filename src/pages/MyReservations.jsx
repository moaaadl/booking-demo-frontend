import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Download,
  Calendar,
  MapPin,
  SlidersHorizontal,
  ChevronDown,
  X,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import httpClient from "@/lib/api";

const STATIC_MOCK_DATA = [
  {
    id: 1,
    title: "Tech Summit 2024",
    date: "15 Octobre 2024, 09:00",
    location: "Palais des Congrès, Paris",
    tickets: 2,
    total: 1600,
    status: "Confirmées",
  },
  {
    id: 2,
    title: "Jazz Night Under the Stars",
    date: "22 Octobre 2024, 20:30",
    location: "Blue Note Jazz Club, Lyon",
    tickets: 3,
    total: 2400,
    status: "Confirmées",
  },
  {
    id: 3,
    title: "Design Thinking Workshop",
    date: "05 Novembre 2024, 14:00",
    location: "Studio 42, Bordeaux",
    tickets: 2,
    total: 1900,
    status: "Confirmées",
  },
];

const MyReservations = () => {
  const [reservations, setReservations] = useState(STATIC_MOCK_DATA);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState(null);

  // New States from "Home Page Vibe"
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest"); // latest, price-asc, price-desc
  const filterPanelRef = useRef(null);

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

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const handleDownloadTickets = async (id) => {
    try {
      const response = await httpClient.get(
        `/reservations/${id}/ticket/download`,
        {
          responseType: "blob",
        },
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `reservation_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setToastMsg({
        type: "error",
        message: "Erreur lors du téléchargement des billets.",
      });
    }
  };

  useEffect(() => {
    let mounted = true;

    const fetchReservations = async () => {
      setLoading(true);
      try {
        const response = await httpClient.get("/user/reservations");

        if (mounted && response?.data) {
          if (
            Array.isArray(response.data.data) &&
            response.data.data.length > 0
          ) {
            setReservations(response.data.data);
          }
        }
      } catch {
        // fallback: static mock data already set as initial state
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchReservations();

    return () => {
      mounted = false;
    };
  }, []);

  const filteredReservations = useMemo(() => {
    let result = reservations.filter((res) => {
      const searchMatch =
        !searchQuery ||
        (res.event_title || res.title || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(res.id).includes(searchQuery);
      return searchMatch;
    });

    // Sort logic
    if (sortBy === "price-asc") {
      result = [...result].sort(
        (a, b) =>
          (a.total || a.total_price || 0) - (b.total || b.total_price || 0),
      );
    } else if (sortBy === "price-desc") {
      result = [...result].sort(
        (a, b) =>
          (b.total || b.total_price || 0) - (a.total || a.total_price || 0),
      );
    } else if (sortBy === "latest") {
      result = [...result].sort((a, b) => (b.id || 0) - (a.id || 0));
    }

    return result;
  }, [reservations, searchQuery, sortBy]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("fr-MA", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const PaymentBadge = ({ status }) => {
    const map = {
      paye:       { label: 'Payé',        icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
      confirme:   { label: 'Confirmé',    icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
      en_attente: { label: 'En attente',  icon: Clock,        cls: 'bg-amber-50   text-amber-700   border-amber-100'   },
      echoue:     { label: 'Échoué',      icon: XCircle,      cls: 'bg-red-50     text-red-700     border-red-100'     },
    };
    const cfg = map[status] || map['en_attente'];
    const Icon = cfg.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${cfg.cls}`}>
        <Icon className="w-3 h-3" />
        {cfg.label}
      </span>
    );
  };

  const getEventImage = (item) => {
    const raw = item.event_image;

    if (!raw) {
      return "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=800";
    }

    // Already a full URL
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

    // Build from VITE_API_BASE_URL: "http://127.0.0.1:8000/api" → "http://127.0.0.1:8000"
    const base = (
      import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"
    ).replace(/\/api$/, "");

    // raw path may or may not include "storage/" prefix
    const path = raw.startsWith("storage/") ? raw : `storage/${raw}`;
    return `${base}/${path}`;
  };

  return (
    <div className="h-screen bg-white flex flex-col font-sans overflow-hidden">
      <Navbar />

      <main className="flex-1 overflow-y-auto w-full flex flex-col scroll-smooth">
        <div className="flex-1">
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toastMsg && (
              <div
                className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
                style={{
                  animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {toastMsg.message}
              </div>
            )}
            <div className="mb-8">
              <h1 className="text-3xl md:text-[2.5rem] font-extrabold text-gray-900 leading-tight tracking-tight mb-3">
                Mes billets
              </h1>
              <p className="text-[15px] text-gray-400">
                Gérez vos accès et téléchargez vos billets PDF.
              </p>
            </div>
            <div className="flex items-center justify-between mb-10 border-b border-gray-100">
              <div className="flex items-center gap-0 -mb-px overflow-x-auto">
                <div className="relative whitespace-nowrap px-4 py-3 text-[13px] font-medium text-gray-900">
                  Tous mes achats
                  <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-gray-900 rounded-full" />
                </div>
              </div>
              <div className="flex items-center gap-4 py-2">
                <div className="relative group hidden md:block">
                  <Search className="w-4 h-4 text-gray-300 absolute left-0 top-1/2 -translate-y-1/2 group-focus-within:text-gray-900 transition-colors" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher..."
                    className="pl-6 py-1 bg-transparent text-[13px] font-medium text-gray-900 outline-none w-32 focus:w-48 transition-all border-none placeholder:text-gray-300"
                  />
                </div>
                <div className="relative" ref={filterPanelRef}>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-lg transition-all duration-200 shrink-0 ${
                      showFilters || sortBy !== "latest"
                        ? "text-blue-600 bg-blue-50 border border-blue-100"
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    Trier
                    {sortBy !== "latest" && (
                      <span className="w-5 h-5 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        1
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`}
                    />
                  </button>
                  <div
                    className={`absolute right-0 top-full mt-2 w-[340px] bg-white rounded-2xl border border-gray-100 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.12)] z-50 overflow-hidden transition-all duration-300 origin-top-right ${
                      showFilters
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                    }`}
                  >
                    <div className="p-5 space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-gray-900">
                          Ordre d'affichage
                        </h3>
                        {sortBy !== "latest" && (
                          <button
                            onClick={() => setSortBy("latest")}
                            className="text-[11px] font-semibold text-red-500 hover:text-red-600 transition-colors"
                          >
                            Réinitialiser
                          </button>
                        )}
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                          Trier par
                        </label>
                        <div className="relative">
                          <select
                            value={sortBy}
                            onChange={(e) => {
                              setSortBy(e.target.value);
                              setShowFilters(false);
                            }}
                            className="w-full h-10 px-3 pr-8 bg-gray-50 border border-gray-100 rounded-xl text-[13px] font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 appearance-none transition-all cursor-pointer"
                          >
                            <option value="latest">Plus récentes</option>
                            <option value="price-asc">Prix croissant</option>
                            <option value="price-desc">Prix décroissant</option>
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {(sortBy !== "latest" || searchQuery) && (
              <div className="flex flex-wrap items-center gap-2 mb-6 card-fade-in">
                {searchQuery && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-[12px] font-semibold rounded-full">
                    <Search className="w-3 h-3" />
                    {searchQuery}
                    <button
                      onClick={() => setSearchQuery("")}
                      className="ml-0.5 hover:text-blue-900 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {sortBy !== "latest" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 text-[12px] font-semibold rounded-full">
                    {sortBy === "price-asc" && "Prix ↑"}
                    {sortBy === "price-desc" && "Prix ↓"}
                    <button
                      onClick={() => setSortBy("latest")}
                      className="ml-0.5 hover:text-purple-900 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-col gap-6 w-full">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-white overflow-hidden border border-gray-100 flex flex-col sm:flex-row min-h-[220px]"
                  >
                    <div className="relative w-full sm:w-[320px] h-52 sm:h-auto bg-gray-50 overflow-hidden animate-pulse shrink-0 border-r border-gray-100/50" />
                    <div className="p-6 flex flex-col sm:flex-row flex-1 items-center gap-6">
                      <div className="flex flex-col flex-1 gap-4 animate-pulse justify-center w-full">
                        <div className="h-5 bg-gray-50 rounded-md w-[60%]" />
                        <div className="h-4 bg-gray-50 rounded-md w-[25%] mb-4" />
                        <div className="h-4 bg-gray-50 rounded-md w-[40%]" />
                        <div className="h-4 bg-gray-50 rounded-md w-[30%]" />
                      </div>
                      <div className="w-full sm:w-40 h-12 bg-gray-50 rounded-xl animate-pulse shrink-0 mt-4 sm:mt-0" />
                    </div>
                  </div>
                ))
              ) : filteredReservations.length > 0 ? (
                filteredReservations.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="rounded-2xl bg-white overflow-hidden flex flex-col sm:flex-row border border-gray-200/80 card-fade-in relative min-h-[220px] shadow-sm"
                    style={{ animationDelay: `${idx * 60}ms` }}
                  >
                    {/* Left: Event Image */}
                    <div className="relative w-full sm:w-[340px] h-56 sm:h-auto overflow-hidden bg-gray-100 shrink-0 border-r border-gray-100">
                      <img
                        src={getEventImage(item)}
                        alt={item.event_title || item.title || "Event"}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg text-[11px] font-black tracking-widest text-slate-900 uppercase shadow-sm border border-black/5">
                        Commande #{item.id || idx + 101}
                      </div>
                    </div>

                    {/* Middle + Right Area */}
                    <div className="p-6 sm:p-8 flex flex-col sm:flex-row flex-1 items-stretch gap-6 sm:gap-8">
                      {/* Middle: Info Section */}
                      <div className="flex flex-col flex-1 justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-4 mb-4">
                            <h3 className="text-[20px] md:text-[24px] font-extrabold text-slate-900 line-clamp-2 leading-tight flex-1">
                              {item.event_title ||
                                item.title ||
                                item.event?.title ||
                                "Événement"}
                            </h3>
                            <span className="shrink-0 px-3 py-1.5 rounded-full text-[13px] font-black whitespace-nowrap bg-blue-50 text-blue-700">
                              {formatCurrency(
                                item.total || item.total_price || 0,
                              )}{" "}
                              MAD
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mb-6">
                            <span className="inline-block text-[12px] font-bold text-gray-500 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-md border border-gray-100/80 text-center">
                              {item.tickets || item.tickets_count || 1} x Accès validé
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2.5">
                          <div className="flex items-center text-gray-500 font-medium">
                            <Calendar className="w-4 h-4 mr-3 flex-shrink-0 text-gray-400" />
                            <span className="text-[14px]">
                              {item.date ||
                                item.event?.start_date ||
                                "Date confirmée"}
                            </span>
                          </div>
                          <div className="flex items-center text-gray-500 font-medium">
                            <MapPin className="w-4 h-4 mr-3 flex-shrink-0 text-gray-400" />
                            <span className="text-[14px] line-clamp-1">
                              {item.venue ||
                                item.location ||
                                "Lieu de l'événement"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Action Button */}
                      <div className="shrink-0 flex items-center justify-center sm:pl-8 sm:border-l sm:border-gray-100 mt-6 sm:mt-0">
                        <button
                          onClick={() => handleDownloadTickets(item.id)}
                          className="cursor-pointer w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[13px] font-bold transition-all shadow-sm active:scale-95"
                        >
                          <Download className="w-4 h-4" />
                          Télécharger les billets
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-24 text-center flex flex-col items-center justify-center bg-gray-50 rounded-[24px] border border-gray-100 border-dashed w-full">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                    <Calendar className="w-6 h-6 text-gray-300" />
                  </div>
                  <p className="text-gray-900 text-lg font-bold mb-1">
                    Aucun billet trouvé
                  </p>
                  <p className="text-gray-400 text-sm max-w-sm">
                    Vous n'avez pas encore acheté de billets.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
        <Footer />
      </main>
    </div>
  );
};

export default MyReservations;
