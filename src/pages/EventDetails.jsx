import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import httpClient from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Calendar, MapPin, Ticket, Navigation, ChevronRight, User } from 'lucide-react';

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Contournement du bug d'icône par défaut sous React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const EventDetails = () => {
  const { id } = useParams();
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await httpClient.get(`/events/${id}`);
        const data = response.data.data || response.data;
        setEventData(data);
      } catch {
        const msg = "Impossible de charger les détails de l'événement.";
        setError(msg);
        setToast({ type: "error", message: msg });
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  if (loading) {
    return (
      <div className="h-screen bg-white flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          {/* Hero skeleton */}
          <div className="w-full max-w-[1280px] mx-auto h-[450px] sm:h-[500px] lg:h-[550px] sm:rounded-3xl overflow-hidden sm:mt-4 bg-gray-100 relative">
            <div className="skeleton-shimmer" />
          </div>
          {/* Content skeleton */}
          <div className="max-w-[1280px] mx-auto px-4 md:px-8 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-6">
              <div className="h-7 bg-gray-100 rounded-lg w-64 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-100 rounded-md w-full relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                <div className="h-4 bg-gray-100 rounded-md w-[90%] relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                <div className="h-4 bg-gray-100 rounded-md w-[75%] relative overflow-hidden"><div className="skeleton-shimmer" /></div>
              </div>
              <div className="h-[300px] bg-gray-100 rounded-3xl relative overflow-hidden mt-8"><div className="skeleton-shimmer" /></div>
            </div>
            <div className="lg:col-span-4">
              <div className="bg-gray-50 rounded-3xl p-8 space-y-6">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-100 rounded w-16 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                      <div className="h-4 bg-gray-100 rounded w-32 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                    </div>
                  </div>
                ))}
                <div className="h-14 bg-gray-100 rounded-2xl relative overflow-hidden mt-4"><div className="skeleton-shimmer" /></div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <h2 className="text-2xl font-bold mb-4">{error || "Événement introuvable"}</h2>
          <Link to="/" className="text-[#0057FF] hover:underline">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  const title = eventData.title;
  const imageUrl = eventData.cover_image;
  const categoryName = eventData.category;
  const location = eventData.venue;
  const city = eventData.city || "Marseille";
  const address = eventData.address || "2 Boulevard de la Libération";
  const lat = eventData.lat || 43.2965;
  const lng = eventData.lng || 5.3698;
  const fullAddress = `${address}, ${city}`;
  const price = eventData.price;
  const capacity = `${parseFloat(eventData.remaining_seats)} restantes`;
  
  // Format dates
  const dateObj = new Date(eventData.date);
  const dateStr = dateObj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const timeStr = eventData.time; 

  // Organisateur
  const organizerName = eventData.organizer;
  const organizerInitials = organizerName ? organizerName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : "EE";

  return (
    <div className="h-screen bg-white flex flex-col font-sans overflow-hidden">
      <Navbar />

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

      <main className="flex-1 overflow-y-auto flex flex-col">
        <div className="flex-1 pb-24 card-fade-in">
        {/* Section Hero (Bannière Dynamique) */}
        <section className="relative w-full max-w-[1280px] mx-auto h-[450px] sm:h-[500px] lg:h-[550px] rounded-b-none sm:rounded-3xl overflow-hidden sm:mt-4 shadow-sm">
          <img
            src={imageUrl} 
            alt={title}
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10"></div>
          
          <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 z-20">
            <div className="max-w-4xl">
              <span className="inline-block bg-[#0057FF] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-widest py-1 px-3 rounded mb-4">
                Événement {categoryName || 'vedette'}
              </span>
              <h1 className="text-white font-extrabold text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem] leading-[1.05] tracking-tight">
                {title}
              </h1>
              {eventData.subtitle && (
                <p className="mt-4 text-[#e0dacd] text-xl font-medium tracking-widest uppercase">
                  {eventData.subtitle}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Détails de l'événement */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-8 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* COLONNE GAUCHE (Contenu) */}
          <div className="lg:col-span-8 pr-0 lg:pr-8">
            <h2 className="text-2xl font-extrabold text-[#1a1a1a] mb-5 tracking-tight">À propos de l'événement</h2>
            
            <div className="text-gray-600 space-y-5 text-[15px] leading-relaxed mb-12">
              <p>
                {eventData.description || "Plongez au cœur de l'expérience musicale la plus attendue de l'année. Le Festival de Musique d'Été revient pour une édition spectaculaire à Central Park, réunissant des artistes internationaux et des talents émergents dans un cadre naturel iconique. Une journée entière de performances live, de gastronomie locale et d'installations artistiques immersives."}
              </p>
              {!eventData.description && (
                <p>
                  Que vous soyez fan de rock indépendant, d'électro ou de pop alternative, notre programmation diversifiée saura combler toutes vos attentes. Rejoignez des milliers de passionnés pour célébrer l'art et la culture sous le soleil de New York.
                </p>
              )}
            </div>
            
            <div className="flex justify-between items-end mb-5">
              <h2 className="text-2xl font-extrabold text-[#1a1a1a] tracking-tight">Emplacement</h2>
              <a 
                href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-[#0057FF] text-sm font-semibold hover:underline"
              >
                <Navigation className="w-4 h-4 mr-1.5" />
                Obtenir l'itinéraire
              </a>
            </div>
            
            <div className="relative bg-gray-200 rounded-3xl overflow-hidden h-[300px] shadow-sm z-0">
              <MapContainer 
                center={[lat, lng]} 
                zoom={14} 
                scrollWheelZoom={false} 
                className="w-full h-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />
                <Marker position={[lat, lng]}>
                  <Popup>
                    <div className="font-bold">{location || title}</div>
                    <div className="text-xs text-gray-600">{fullAddress}</div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>

          {/* COLONNE DROITE (Cartes Sticky) */}
          <div className="lg:col-span-4">
            <div className="sticky top-8 space-y-6">
              
              {/* Carte Principale : Détails et Réservation */}
              <div className="bg-[#FAF9F7] rounded-3xl p-8 shadow-sm border border-gray-100/50 hover:shadow-md transition-shadow">
                
                {/* Ligne 1 : Date */}
                <div className="flex items-start gap-4 mb-7">
                  <div className="bg-[#E6EFFF] p-2.5 rounded-xl text-[#0057FF] shrink-0">
                    <Calendar className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">QUAND</p>
                    <h4 className="font-bold text-[#1a1a1a] text-[15px]">{dateStr}</h4>
                    <p className="text-sm text-gray-500 font-medium tracking-wide">{timeStr}</p>
                  </div>
                </div>

                {/* Ligne 2 : Lieu */}
                <div className="flex items-start gap-4 mb-7">
                  <div className="bg-[#E6EFFF] p-2.5 rounded-xl text-[#0057FF] shrink-0">
                    <MapPin className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">OÙ</p>
                    <h4 className="font-bold text-[#1a1a1a] text-[15px]">{location}</h4>
                    <p className="text-sm text-gray-500 font-medium tracking-wide">{city}</p>
                  </div>
                </div>

                {/* Ligne 3 : Places */}
                <div className="flex items-start gap-4">
                  <div className="bg-[#E6EFFF] p-2.5 rounded-xl text-[#0057FF] shrink-0">
                    <Ticket className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">PLACES</p>
                    <h4 className="font-bold text-[#1a1a1a] text-[15px]">{capacity}</h4>
                    <p className="text-xs text-[#E53935] font-bold tracking-wide mt-0.5">Bientôt épuisé !</p>
                  </div>
                </div>

                <hr className="my-8 border-gray-200/80" />

                {/* Prix */}
                <div className="flex justify-between items-center mb-6">
                  <span className="text-gray-400 text-sm font-semibold tracking-wide">Prix d'entrée</span>
                  <span className="text-3xl font-black text-[#1a1a1a] tracking-tight">{price} MAD</span>
                </div>

                {/* Bouton */}
                <Link to={`/events/${id}/checkout`} className="w-full bg-[#0057FF] hover:bg-[#004BE6] text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-[0_8px_20px_-6px_rgba(0,87,255,0.4)] hover:shadow-[0_12px_24px_-6px_rgba(0,87,255,0.5)] active:scale-[0.98] flex items-center justify-center group">
                  Réserver des billets
                  <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>

                {/* Info */}
                <p className="text-center text-[9px] text-gray-400 font-bold uppercase mt-5 tracking-widest">
                  Annulation gratuite jusqu'à un mois avant
                </p>
              </div>

              {/* Carte Secondaire : Organisateur */}
              <div className="bg-[#FAF9F7] rounded-2xl p-4 px-5 flex items-center justify-between border border-gray-100/50 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-emerald-900 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-inner shrink-0 uppercase">
                    {organizerInitials}
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Organisé par</p>
                    <p className="font-bold text-[#1a1a1a] text-[14px]">{organizerName}</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center bg-white text-gray-400">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>

            </div>
          </div>

        </section>
        </div>
        <Footer />
      </main>
    </div>
  );
};

export default EventDetails;
