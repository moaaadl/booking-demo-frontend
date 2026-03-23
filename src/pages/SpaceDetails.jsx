import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import httpClient from "@/api/httpClient";
import Navbar from "@/components/Navbar";
import { MapPin, Wifi, Snowflake, Coffee, Calendar, Info, ChevronDown, Lock } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for Leaflet default icon bug in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const SpaceDetails = () => {
  const { id } = useParams();
  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [duration, setDuration] = useState(1);

  // Mock data for initial development if API is not yet ready
  const mockSpace = {
    title: "Chambre Privée - Maarif",
    city: "Casablanca, Maroc",
    price_per_day: "350.00",
    description: "Profitez d'un cadre de travail exceptionnel au cœur du quartier Maarif. Cette chambre privée a été conçue pour les professionnels exigeants recherchant calme et productivité. L'espace est équipé d'un mobilier ergonomique et bénéficie d'une lumière naturelle abondante tout au long de la journée.",
    amenities: [
      { icon: "wifi", label: "CONNEXION", value: "Fibre Optique" },
      { icon: "snow", label: "CONFORT", value: "Climatisation" },
      { icon: "coffee", label: "SERVICES", value: "Café illimité" }
    ],
    lat: 33.5892,
    lng: -7.6328,
    imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1600"
  };

  useEffect(() => {
    const fetchSpace = async () => {
      try {
        const response = await httpClient.get(`/spaces/${id}`);
        const data = response.data.data || response.data;
        setSpace({ ...mockSpace, ...data });
      } catch (err) {
        console.error("API error, using mock data for demo", err);
        setSpace(mockSpace);
      } finally {
        setLoading(false);
      }
    };
    fetchSpace();
  }, [id]);

  if (loading || !space) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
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
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 mb-12">
        {/* Hero Section */}
        <section className="relative w-full h-[400px] md:h-[550px] rounded-3xl overflow-hidden shadow-sm mb-10">
          <img
            src={space.imageUrl}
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
              <h2 className="text-xl font-extrabold text-gray-900 mb-4">À propos de cet espace</h2>
              <div className="text-gray-500 text-[15.5px] leading-relaxed">
                {space.description}
              </div>
            </div>

            {/* Amenities Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4 border-t border-b border-gray-50">
              {space.amenities.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <div className="bg-slate-50 p-3 rounded-2xl">
                    {amenityIcons[item.icon] || <Info className="w-5 h-5 text-gray-400" />}
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-tight">
                      {item.label}
                    </h4>
                    <p className="font-bold text-gray-900 text-sm">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Location Section */}
            <div>
              <h2 className="text-xl font-extrabold text-gray-900 mb-6">Localisation</h2>
              <div className="relative bg-gray-100 rounded-3xl overflow-hidden h-[300px] z-0">
                <MapContainer center={[space.lat, space.lng]} zoom={15} scrollWheelZoom={false} className="w-full h-full grayscale">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[space.lat, space.lng]}>
                    <Popup>{space.title}</Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>
          </div>

          {/* Right Column (Booking Card) */}
          <div className="lg:col-span-4 lg:sticky lg:top-8">
            <div className="bg-white border border-gray-100 rounded-[32px] p-8 shadow-[0_10px_40px_-5px_rgba(0,0,0,0.04)]">
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-3xl font-black text-gray-900 tracking-tight">{space.price_per_day} MAD</span>
                <span className="text-gray-400 font-medium tracking-tight">/ jour</span>
              </div>

              <div className="space-y-6 mb-8">
                {/* Date Input */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                    DATE DE DÉBUT
                  </label>
                  <div className="relative group">
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full h-14 bg-slate-50 border-none rounded-2xl px-5 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer"
                      placeholder="mm/dd/yyyy"
                    />
                    <Calendar className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none group-focus-within:text-blue-500 transition-colors" />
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
                      onChange={(e) => setDuration(parseInt(e.target.value))}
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
                  <span className="text-sm font-medium text-gray-400 tracking-tight">{space.price_per_day} MAD x {duration} jour{duration > 1 ? 's' : ''}</span>
                  <span className="text-sm font-bold text-gray-800 tracking-tight">{subtotal} MAD</span>
                </div>
                <div className="flex justify-between items-center px-1">
                  <span className="text-sm font-medium text-gray-400 tracking-tight">Frais de service</span>
                  <span className="text-sm font-bold text-gray-800 tracking-tight">{serviceFee} MAD</span>
                </div>
                <div className="pt-4 border-t border-gray-50 flex justify-between items-center px-1">
                  <span className="text-base font-bold text-gray-900">Total</span>
                  <span className="text-xl font-black text-blue-600 tracking-tight">{total} MAD</span>
                </div>
              </div>

              {/* Reserve Button */}
              <button className="w-full h-14 bg-[#006AFF] hover:bg-blue-700 active:scale-[0.98] text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 mb-4">
                Réserver cet espace
              </button>

              <p className="text-center text-[10px] text-gray-400 font-semibold italic tracking-tight">
                Vous ne serez débité qu'après confirmation
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-gray-100 mt-20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-black text-gray-900 tracking-tighter">Eventify</h3>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-loose">
              © 2024 EVENTIFY SPACE DISCOVERY. BUILT FOR PRECISION.
            </p>
          </div>
          <div className="flex gap-8 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Host a Space</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SpaceDetails;
