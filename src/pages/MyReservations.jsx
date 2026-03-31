import React, { useState, useEffect } from "react";
import { Download, Calendar, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import httpClient from "@/lib/api";


const FILTERS = ["Toutes", "Confirmées", "En attente", "Annulées"];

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
  const [activeFilter, setActiveFilter] = useState("Toutes");
  const [stats, setStats] = useState({
    total_reservations: 3,
    total_amount_mad: 6000,
    total_tickets: 7,
  });
  const [reservations, setReservations] = useState(STATIC_MOCK_DATA);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const handleDownloadTickets = async (id) => {
    try {
      const response = await httpClient.get(`/reservations/${id}/ticket/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `reservation_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setToastMsg({ type: "error", message: "Erreur lors du téléchargement des billets." });
    }
  };

  useEffect(() => {
    let mounted = true;

    const fetchReservations = async () => {
      setLoading(true);
      try {
        const response = await httpClient.get("/user/reservations");

        if (mounted && response?.data) {
          if (response.data.stats) {
            setStats(response.data.stats);
          }
          if (Array.isArray(response.data.data) && response.data.data.length > 0) {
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

  const filteredReservations = reservations.filter((res) => {
    if (activeFilter === "Toutes") return true;
    return res.status === activeFilter;
  });

  const XIconToast = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );

  return (
    <div className="h-screen bg-gray-50/30 flex flex-col font-sans overflow-hidden">
      <Navbar />

      {/* Toast */}
      {toastMsg && (
        <div
          className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
          style={{ animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)" }}
        >
          <XIconToast />
          {toastMsg.message}
        </div>
      )}

      <main className="flex-1 overflow-y-auto w-full flex flex-col">
        <div className="flex-1 max-w-[1100px] w-full mx-auto px-6 py-12 card-fade-in">
          {/* Header Section */}
          <div className="mb-10">
            <h1 className="text-[40px] font-extrabold text-gray-900 tracking-tight leading-tight mb-2">
              Mes réservations
            </h1>
            <p className="text-[15px] text-gray-600">
              Retrouvez toutes vos réservations ici.
            </p>
          </div>

          {/* Stats Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* Card 1 */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col justify-center shadow-sm">
              <span className="text-[32px] font-black text-gray-900 leading-none mb-3 tracking-tight">
                {stats.total_reservations || stats.totalReservations || 0}
              </span>
              <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">
                RÉSERVATIONS TOTAL
              </span>
            </div>
            {/* Card 2 */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col justify-center shadow-sm">
              <span className="text-[32px] font-black text-gray-900 leading-none mb-3 tracking-tight">
                {stats.total_amount_mad || stats.totalSpent || 0} MAD
              </span>
              <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">
                MONTANT DÉPENSÉ
              </span>
            </div>
            {/* Card 3 */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col justify-center shadow-sm">
              <span className="text-[32px] font-black text-gray-900 leading-none mb-3 tracking-tight">
                {stats.total_tickets || stats.ticketsCount || 0}
              </span>
              <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">
                BILLETS ACHETÉS
              </span>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-2">
            {FILTERS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-5 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 whitespace-nowrap ${activeFilter === tab
                    ? "bg-[#0b5cff] text-white shadow-sm"
                    : "bg-gray-100/80 text-gray-500 hover:bg-gray-200/60"
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Reservations List */}
          <div className="flex flex-col gap-5">
            {loading ? (
              <div className="space-y-5">
                {[1,2,3].map(i => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
                    <div className="flex flex-col flex-1 gap-3">
                      <div className="h-5 bg-gray-100 rounded-lg w-[60%] relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-100 rounded-full relative overflow-hidden"><div className="skeleton-shimmer" /></div><div className="h-3 bg-gray-100 rounded w-32 relative overflow-hidden"><div className="skeleton-shimmer" /></div></div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-100 rounded-full relative overflow-hidden"><div className="skeleton-shimmer" /></div><div className="h-3 bg-gray-100 rounded w-40 relative overflow-hidden"><div className="skeleton-shimmer" /></div></div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-100 rounded w-20 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                        <div className="h-4 bg-gray-100 rounded w-24 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                      </div>
                      <div className="h-10 w-44 bg-gray-100 rounded-xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredReservations.length > 0 ? (
              filteredReservations.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                  {/* Left: Info */}
                  <div className="flex flex-col">
                    <h3 className="text-[17px] font-bold text-gray-900 mb-3">
                      {item.event_title || item.title || item.event?.title || "Événement inconnu"}
                    </h3>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center text-gray-500">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span className="text-[13px] font-medium">
                          {item.date ||
                            item.event?.start_date ||
                            "Date inconnue"}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <MapPin className="w-4 h-4 mr-2" />
                        <span className="text-[13px] font-medium">
                          {item.venue || item.location || item.event?.venue || "Lieu inconnu"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Pricing & Actions */}
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10 border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                    <div className="flex flex-col items-start md:items-center gap-1.5">
                      <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">
                        BILLETS: {item.tickets || item.tickets_count || 1}
                      </span>
                      <span className="text-[15px] font-extrabold text-[#0b5cff]">
                        TOTAL: {item.total || item.total_price || 0} MAD
                      </span>
                    </div>

                    <button 
                      onClick={() => handleDownloadTickets(item.id)}
                      className="flex items-center justify-center gap-2 font-semibold text-[13px] py-2.5 px-5 rounded-xl transition-colors duration-200 w-full md:w-auto bg-[#0b5cff] hover:bg-blue-700 text-white"
                    >
                      <Download className="w-4 h-4" />
                      Télécharger les billets
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center flex flex-col items-center justify-center">
                <div className="text-gray-400 mb-2">
                  <Calendar className="w-10 h-10 mx-auto opacity-50" />
                </div>
                <p className="text-gray-500 text-[14px]">
                  Aucune réservation trouvée pour ce filtre.
                </p>
              </div>
            )}
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
};

export default MyReservations;
