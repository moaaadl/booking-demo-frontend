import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import httpClient, { resolveStorageUrl } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Calendar, MapPin, Ticket, Navigation, ChevronRight, User, Star } from 'lucide-react';

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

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
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [canReview, setCanReview] = useState(false);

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

    const fetchReviews = async () => {
      setReviewsLoading(true);
      try {
        const res = await httpClient.get(`/events/${id}/reviews`);
        setReviews(res.data.data || res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setReviewsLoading(false);
      }
    };

    const checkReviewEligibility = async () => {
      const token = localStorage.getItem('eventefy_token') || localStorage.getItem('token') || localStorage.getItem('authToken');
      if (token) {
        try {
          const res = await httpClient.get(`/events/${id}/reviews/can-review`);
          setCanReview(res.data.can_review);
        } catch (err) {
          console.error('Error checking review eligibility', err);
        }
      }
    };

    fetchEvent();
    fetchReviews();
    checkReviewEligibility();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newReview.rating) return;
    setSubmittingReview(true);
    try {
      const res = await httpClient.post(`/events/${id}/reviews`, newReview);
      setToast({ type: 'success', message: 'Avis ajouté avec succès !' });
      // Prepend to reviews
      setReviews(prev => [res.data.review, ...prev]);
      setCanReview(false); // Hide form after submitting
      setNewReview({ rating: 5, comment: '' });
      // Ideally refetch event to update average rating, but we can skip it or do it if needed
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Erreur lors de l\'ajout de l\'avis.' });
      if (err.response?.status === 400) {
        setCanReview(false);
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-white flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          {/* Hero skeleton */}
          <div className="w-full h-[480px] sm:h-[540px] lg:h-[600px] bg-gray-100 relative overflow-hidden">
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
  const imageUrl = resolveStorageUrl(eventData.cover_image);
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
          {toast.type === 'success' ? <CheckIcon /> : <XIcon />}
          {toast.message}
        </div>
      )}

      <main className="flex-1 overflow-y-auto flex flex-col">
        <div className="flex-1 pb-24 card-fade-in">
        {/* Section Hero */}
        <section className="relative w-full h-[480px] sm:h-[540px] lg:h-[600px] overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          {/* Gradient: subtle top fade + strong bottom fade */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10 z-10" />

          <div className="absolute bottom-0 left-0 w-full px-6 md:px-12 pb-10 z-20 max-w-[1280px] mx-auto">
            {/* Pill tags */}
            <div className="flex items-center gap-2 mb-4">
              {categoryName && (
                <span className="px-3 py-1 bg-[#0057FF] text-white text-[11px] font-black uppercase tracking-widest rounded-full">
                  {categoryName}
                </span>
              )}
              {city && (
                <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-widest rounded-full border border-white/20">
                  {city}
                </span>
              )}
            </div>

            <h1 className="text-white font-black text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-tight mb-3 max-w-3xl">
              {title}
            </h1>

            {eventData.description && (
              <p className="text-white/70 text-[15px] font-medium max-w-xl leading-relaxed line-clamp-2">
                {eventData.description}
              </p>
            )}
          </div>
        </section>

        {/* Détails de l'événement */}
        <section className="max-w-[1280px] mx-auto px-4 md:px-8 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* COLONNE GAUCHE (Contenu) */}
          <div className="lg:col-span-8 pr-0 lg:pr-8">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-5 tracking-tight">À propos de l'événement</h2>
            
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
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Emplacement</h2>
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
            
            <div className="relative bg-gray-50 rounded-[24px] border border-gray-200/80 overflow-hidden h-[300px] shadow-sm z-0">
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

            {/* Avis et Évaluations */}
            <div className="mt-12 mb-8">
              <h2 className="text-2xl font-extrabold text-slate-900 mb-6 tracking-tight">Avis et Évaluations</h2>
              
              {canReview && (
                <div className="bg-white rounded-[24px] p-6 mb-8 border border-gray-200/80 shadow-sm">
                  <h3 className="font-bold text-lg mb-3">Laissez un avis</h3>
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-600">Note:</span>
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                          className="focus:outline-none"
                        >
                          <Star className={`w-6 h-6 ${newReview.rating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      placeholder="Partagez votre expérience avec cet événement..."
                      className="w-full rounded-xl border border-gray-200 p-4 text-[14px] focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      rows="3"
                      value={newReview.comment}
                      onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                    ></textarea>
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="px-6 py-2.5 bg-[#0057FF] text-white rounded-xl font-bold text-sm hover:bg-[#004BE6] disabled:opacity-50 transition-colors"
                    >
                      {submittingReview ? 'Envoi en cours...' : 'Soumettre'}
                    </button>
                  </form>
                </div>
              )}

              {reviewsLoading ? (
                <div className="py-8 flex justify-center"><div className="w-6 h-6 border-2 border-[#0057FF] border-t-transparent rounded-full animate-spin"></div></div>
              ) : reviews.length === 0 ? (
                <p className="text-gray-500 text-[14px] italic">Aucun avis pour le moment.</p>
              ) : (
                <div className="space-y-6">
                  {reviews.map(review => (
                    <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0">
                      <div className="flex items-start gap-4">
                        {review.user?.avatar ? (
                          <img src={review.user.avatar} alt="User" className="w-10 h-10 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-10 h-10 bg-emerald-900 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                            {review.user?.name ? review.user.name[0].toUpperCase() : 'U'}
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-[14px]">{review.user?.name || 'Utilisateur inconnu'}</span>
                            <span className="text-xs text-gray-400">
                              {new Date(review.created_at).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 mb-2">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star key={star} className={`w-3.5 h-3.5 ${review.rating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                            ))}
                          </div>
                          {review.comment && (
                            <p className="text-gray-600 text-[14px] leading-relaxed">
                              {review.comment}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* COLONNE DROITE (Cartes Sticky) */}
          <div className="lg:col-span-4">
            <div className="sticky top-8 space-y-6">
              
              {/* Carte Principale : Détails et Réservation */}
              <div className="bg-white rounded-[24px] p-8 shadow-sm border border-gray-200/80 hover:shadow-md transition-shadow">
                
                {/* Ligne 1 : Date */}
                <div className="flex items-start gap-4 mb-7">
                  <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600 shrink-0">
                    <Calendar className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">QUAND</p>
                    <h4 className="font-bold text-slate-900 text-[15px]">{dateStr}</h4>
                    <p className="text-sm text-gray-500 font-medium tracking-wide">{timeStr}</p>
                  </div>
                </div>

                {/* Ligne 2 : Lieu */}
                <div className="flex items-start gap-4 mb-7">
                  <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600 shrink-0">
                    <MapPin className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">OÙ</p>
                    <h4 className="font-bold text-slate-900 text-[15px]">{location}</h4>
                    <p className="text-sm text-gray-500 font-medium tracking-wide">{city}</p>
                  </div>
                </div>

                {/* Ligne 3 : Places */}
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600 shrink-0">
                    <Ticket className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">PLACES</p>
                    <h4 className="font-bold text-slate-900 text-[15px]">{capacity}</h4>
                    <p className="text-xs text-red-500 font-bold tracking-wide mt-0.5">Bientôt épuisé !</p>
                  </div>
                </div>

                <hr className="my-8 border-gray-100" />

                {/* Prix */}
                <div className="flex justify-between items-center mb-6">
                  <span className="text-gray-400 text-sm font-semibold tracking-wide">Prix d'entrée</span>
                  <span className="text-3xl font-black text-slate-900 tracking-tight">{price} MAD</span>
                </div>

                {/* Bouton */}
                <Link to={`/events/${id}/checkout`} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-sm active:scale-[0.98] flex items-center justify-center group">
                  Réserver des billets
                  <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>

                {/* Info */}
                <p className="text-center text-[9px] text-gray-400 font-bold uppercase mt-5 tracking-widest">
                  Annulation gratuite jusqu'à un mois avant
                </p>
              </div>

              {/* Carte Secondaire : Organisateur */}
              <div className="bg-white rounded-[24px] p-4 px-5 flex items-center justify-between border border-gray-200/80 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center text-[15px] font-extrabold shrink-0 uppercase">
                    {organizerInitials}
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Organisé par</p>
                    <p className="font-bold text-slate-900 text-[14px]">{organizerName}</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center bg-gray-50 text-gray-400 hover:border-gray-300 transition-colors">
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
