import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import httpClient from "@/lib/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Calendar } from "@/components/ui/calendar";
import {
  MapPin,
  Wifi,
  Snowflake,
  Coffee,
  Calendar as CalendarIcon,
  Info,
  ChevronDown,
  Lock,
  Navigation,
} from "lucide-react";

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


import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for Leaflet default icon bug in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const SpaceDetails = () => {
  const { id } = useParams();
  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookedDates, setBookedDates] = useState([]);
  const getTodayDate = () => new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(getTodayDate());
  const [duration, setDuration] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const calendarRef = useRef(null);
  const navigate = useNavigate();

  // Close calendar on click outside
  useEffect(() => {
    if (!calendarOpen) return;
    const handleClick = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [calendarOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const mockSpace = useMemo(
    () => ({
      title: "Chambre Privée - Maarif",
      city: "Casablanca, Maroc",
      price_per_day: "350.00",
      description:
        "Profitez d'un cadre de travail exceptionnel au cœur du quartier Maarif. Cette chambre privée a été conçue pour les professionnels exigeants recherchant calme et productivité. L'espace est équipé d'un mobilier ergonomique et bénéficie d'une lumière naturelle abondante tout au long de la journée.",
      amenities: [
        { icon: "wifi", label: "CONNEXION", value: "Fibre Optique" },
        { icon: "snow", label: "CONFORT", value: "Climatisation" },
        { icon: "coffee", label: "SERVICES", value: "Café illimité" },
      ],
      lat: 33.5892,
      lng: -7.6328,
      address: "2 Boulevard de la Libération, Maarif",
      imageUrl:
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1600",
    }),
    [],
  );

  useEffect(() => {
    const fetchSpace = async () => {
      try {
        const response = await httpClient.get(`/spaces/${id}`);
        const data = response.data.data || response.data;
        setSpace({ ...mockSpace, ...data });
      } catch {
        setSpace(mockSpace);
        setToast({
          type: "error",
          message: "Erreur lors du chargement des données API.",
        });
      } finally {
        setLoading(false);
      }
    };
    const fetchBookedDates = async () => {
      try {
        const response = await httpClient.get(`/spaces/${id}/booked-dates`);
        const datesArray = response.data?.data || response.data || [];
        setBookedDates(Array.isArray(datesArray) ? datesArray : []);
      } catch {
        // booked dates unavailable; date conflict check skipped
      }
    };
    fetchSpace();
    fetchBookedDates();
  }, [id, mockSpace]);

  // Clear error when user changes inputs
  useEffect(() => {
    setError(null);
  }, [startDate, duration]);

  const handleBooking = async () => {
    if (!startDate) {
      setError("Veuillez choisir une date de début.");
      return;
    }

    // Check overlaps
    const start = new Date(startDate);
    for (let i = 0; i < duration; i++) {
      const current = new Date(start);
      current.setDate(current.getDate() + i);
      const formatted = current.toISOString().split("T")[0];
      if (bookedDates.includes(formatted)) {
        setError(
          `La période sélectionnée inclut une date déjà réservée (${formatted}).`,
        );
        return;
      }
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await httpClient.post("/space-reservations", {
        space_id: id,
        start_date: startDate,
        duration: duration,
      });
      const reservationId = response.data?.data?.id || response.data?.id;
      navigate(`/spaces/${id}/checkout`, {
        state: { reservationId, startDate, duration },
      });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || "Une erreur est survenue lors de la réservation.";
      setError(msg);
      setToast({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !space) {
    return (
      <div className="h-screen bg-white flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Hero skeleton */}
            <div className="w-full h-[400px] md:h-[550px] rounded-3xl bg-gray-100 relative overflow-hidden mb-10">
              <div className="skeleton-shimmer" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-8 space-y-6">
                <div className="h-5 bg-gray-100 rounded-lg w-32 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                <div className="h-10 bg-gray-100 rounded-xl w-[70%] relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                <div className="h-4 bg-gray-100 rounded-md w-48 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                <div className="space-y-3 mt-8">
                  <div className="h-4 bg-gray-100 rounded-md w-full relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="h-4 bg-gray-100 rounded-md w-[85%] relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="h-4 bg-gray-100 rounded-md w-[70%] relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                </div>
                <div className="grid grid-cols-3 gap-6 mt-6">
                  {[1,2,3].map(i => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                      <div className="space-y-2 flex-1">
                        <div className="h-3 bg-gray-100 rounded w-16 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                        <div className="h-4 bg-gray-100 rounded w-24 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="h-[300px] bg-gray-100 rounded-3xl relative overflow-hidden mt-8"><div className="skeleton-shimmer" /></div>
              </div>
              <div className="lg:col-span-4">
                <div className="bg-white border border-gray-100 rounded-[32px] p-8 space-y-6">
                  <div className="h-8 bg-gray-100 rounded-lg w-40 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="h-14 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="h-14 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-100 rounded w-full relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                    <div className="h-4 bg-gray-100 rounded w-full relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  </div>
                  <div className="h-14 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const amenityIcons = {
    wifi: <Wifi className="w-5 h-5 text-blue-600" />,
    snow: <Snowflake className="w-5 h-5 text-blue-600" />,
    coffee: <Coffee className="w-5 h-5 text-blue-600" />,
  };

  const serviceFee = 0;
  const subtotal = space.price_per_day * duration;
  const total = subtotal + serviceFee;

  return (
    <div className="h-screen bg-white flex flex-col font-sans overflow-hidden">
      <Navbar />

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

      <main className="flex-1 overflow-y-auto w-full flex flex-col">
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 mb-12 card-fade-in">
          {/* Hero Section */}
          <section className="relative w-full h-[400px] md:h-[550px] rounded-3xl overflow-hidden shadow-sm mb-10">
            <img
              src={
                space.cover_image ||
                (space.photos?.length > 0 ? space.photos[0] : space.imageUrl)
              }
              alt={space.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </section>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column (Info) */}
            <div className="lg:col-span-8 flex flex-col gap-10">
              <div>
                <span className="inline-block bg-[#EBF5FF] text-[#006AFF] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider py-1.5 px-4 rounded-lg mb-4">
                  ESPACE DISPONIBLE
                </span>
                <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-[1.1] mb-2">
                  {space.title}
                </h1>
                <div className="flex items-center text-gray-400 font-medium">
                  <MapPin className="w-4 h-4 mr-1.5" />
                  <span className="text-sm">{space.city}</span>
                </div>
              </div>

              {/* About */}
              <div>
                <h2 className="text-xl font-extrabold text-gray-900 mb-4">
                  À propos de cet espace
                </h2>
                <div className="text-gray-500 text-[15.5px] leading-relaxed">
                  {space.description}
                </div>
              </div>

              {/* Amenities Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4 border-t border-b border-gray-50">
                {space.amenities.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <div className="bg-slate-50 p-3 rounded-2xl">
                      {amenityIcons[item.icon] || (
                        <Info className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-tight">
                        {item.label}
                      </h4>
                      <p className="font-bold text-gray-900 text-sm">
                        {item.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Location Section */}
              <div>
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-xl font-extrabold text-gray-900">Emplacement</h2>
                  {space.lat && space.lng && (
                    <a 
                      href={`https://www.google.com/maps/dir/?api=1&destination=${space.lat},${space.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-[#006AFF] text-sm font-semibold hover:underline"
                    >
                      <Navigation className="w-4 h-4 mr-1.5" />
                      Obtenir l'itinéraire
                    </a>
                  )}
                </div>
                {space.lat && space.lng && (
                  <div className="relative bg-gray-100 rounded-3xl overflow-hidden h-[300px] z-0 mb-6">
                    <MapContainer
                      center={[space.lat, space.lng]}
                      zoom={15}
                      scrollWheelZoom={false}
                      className="w-full h-full"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                      />
                      <Marker position={[space.lat, space.lng]}>
                        <Popup>{space.title}</Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                )}

                <div className="flex items-center gap-4 bg-white border border-gray-100 p-6 rounded-3xl shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <div className="bg-blue-50 p-3 rounded-2xl">
                    <MapPin className="w-6 h-6 text-[#006AFF]" />
                  </div>
                  <div>
                    <p className="text-gray-900 font-extrabold text-lg leading-tight">
                      {space.address || "Adresse non spécifiée"}
                    </p>
                    <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1">
                      {space.city}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (Booking Card) */}
            <div className="lg:col-span-4 lg:sticky lg:top-8">
              <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_10px_40px_-5px_rgba(0,0,0,0.04)] relative">
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-3xl font-black text-gray-900 tracking-tight">
                    {space.price_per_day} MAD
                  </span>
                  <span className="text-gray-400 font-medium tracking-tight">
                    / jour
                  </span>
                </div>

                <div className="space-y-6 mb-8">
                  {/* Date Input with Calendar Popover */}
                  <div className="space-y-2" ref={calendarRef}>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                      DATE DE DÉBUT
                    </label>
                    <button
                      type="button"
                      onClick={() => setCalendarOpen(!calendarOpen)}
                      className={`w-full h-14 bg-slate-50 rounded-2xl px-5 text-sm font-semibold text-left outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer flex items-center justify-between ${
                        calendarOpen ? "ring-2 ring-blue-100" : ""
                      }`}
                    >
                      <span className={startDate ? "text-gray-700" : "text-gray-400"}>
                        {startDate
                          ? new Date(startDate + "T00:00:00").toLocaleDateString("fr-FR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                          : "Sélectionner une date"}
                      </span>
                      <CalendarIcon className={`w-4 h-4 transition-colors ${
                        calendarOpen ? "text-blue-500" : "text-gray-300"
                      }`} />
                    </button>

                    {/* Calendar Dropdown */}
                    <div
                      className={`absolute left-0 right-0 z-50 mt-2 transition-all duration-300 origin-top ${
                        calendarOpen
                          ? "opacity-100 scale-100 translate-y-0"
                          : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                      }`}
                    >
                      <div className="bg-white rounded-2xl shadow-[0_16px_48px_-12px_rgba(0,0,0,0.15)] border border-gray-100 p-4">
                        <Calendar
                          selected={startDate ? new Date(startDate + "T00:00:00") : undefined}
                          onSelect={(date) => {
                            if (date) {
                              const y = date.getFullYear();
                              const m = String(date.getMonth() + 1).padStart(2, "0");
                              const d = String(date.getDate()).padStart(2, "0");
                              const formatted = `${y}-${m}-${d}`;
                              setStartDate(formatted);
                              setError(null);
                            }
                            setCalendarOpen(false);
                          }}
                          disabled={(date) => {
                            const y = date.getFullYear();
                            const m = String(date.getMonth() + 1).padStart(2, "0");
                            const d = String(date.getDate()).padStart(2, "0");
                            const formatted = `${y}-${m}-${d}`;
                            const today = getTodayDate();
                            return formatted < today || bookedDates.includes(formatted);
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Duration Picker */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                      DURÉE DU SÉJOUR
                    </label>
                    <div className="relative group">
                      <select
                        value={duration}
                        onChange={(e) => {
                          setDuration(parseInt(e.target.value));
                          setError(null);
                        }}
                        className="w-full h-14 bg-slate-50 border-none rounded-2xl px-5 pr-12 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer"
                      >
                        <option value={1}>1 jour</option>
                        <option value={2}>2 jours</option>
                        <option value={3}>3 jours</option>
                        <option value={7}>1 semaine</option>
                        <option value={30}>1 mois</option>
                      </select>
                      <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none group-focus-within:text-blue-500 transition-colors" />
                    </div>
                  </div>
                </div>

                {/* Price Calculation */}
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-sm font-medium text-gray-400 tracking-tight">
                      {space.price_per_day} MAD x {duration} jour
                      {duration > 1 ? "s" : ""}
                    </span>
                    <span className="text-sm font-bold text-gray-800 tracking-tight">
                      {subtotal} MAD
                    </span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-sm font-medium text-gray-400 tracking-tight">
                      Frais de service
                    </span>
                    <span className="text-sm font-bold text-gray-800 tracking-tight">
                      {serviceFee} MAD
                    </span>
                  </div>
                  <div className="pt-4 border-t border-gray-50 flex justify-between items-center px-1">
                    <span className="text-base font-bold text-gray-900">
                      Total
                    </span>
                    <span className="text-xl font-black text-blue-600 tracking-tight">
                      {total} MAD
                    </span>
                  </div>
                </div>


                {/* Reserve Button */}
                <button
                  onClick={handleBooking}
                  disabled={submitting}
                  className="w-full h-14 bg-[#006AFF] hover:bg-blue-700 active:scale-[0.98] text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 mb-4 disabled:opacity-70"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    "Réserver cet espace"
                  )}
                </button>

                <p className="text-center text-[10px] text-gray-400 font-semibold italic tracking-tight">
                  Vous ne serez débité qu'après confirmation
                </p>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
};

export default SpaceDetails;
