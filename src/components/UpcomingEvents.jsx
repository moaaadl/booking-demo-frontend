import React, { useState, useEffect } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const UpcomingEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('Tous');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/events');
        setEvents(response.data.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatPrice = (priceString) => {
    const price = parseFloat(priceString);
    if (isNaN(price) || price === 0) return 'Gratuit';
    return `${Math.round(price)} MAD`;
  };

  // Generate unique categories for filters
  const dynamicFilters = ['Tous', ...new Set(events.map(e => e.category).filter(Boolean))];

  // Filter events
  const filteredEvents = activeFilter === 'Tous'
    ? events
    : events.filter(e => e.category === activeFilter);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Header */}
      <div className="mb-10">
        <p className="text-blue-600 font-bold text-sm tracking-wider uppercase mb-2">
          MAROC - PRINTEMPS 2026
        </p>
        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
          Événements à venir
        </h2>
        <p className="text-lg text-gray-500">
          Découvrez ce qui se passe autour de vous.
        </p>
      </div>

      {loading && (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-8">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-12">
            {dynamicFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-colors ${
                  activeFilter === filter
                    ? 'bg-black text-white hover:bg-black/90'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="group rounded-2xl border border-gray-100 bg-white overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer block"
                >
                  {/* Image Container */}
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={event.cover_image || 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=800'}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold tracking-wider text-gray-900 uppercase">
                      {event.category || 'Inconnue'}
                    </div>
                  </div>

                  {/* Content Container */}
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 line-clamp-2">
                      {event.title}
                    </h3>
                    
                    <div className="mt-auto flex flex-col gap-2.5">
                      <div className="flex items-center text-gray-600">
                        <Calendar className="w-4 h-4 mr-2.5 flex-shrink-0 text-gray-400" />
                        <span className="text-sm font-medium">{formatDate(event.date)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-gray-600">
                          <MapPin className="w-4 h-4 mr-2.5 flex-shrink-0 text-gray-400" />
                          <span className="text-sm font-medium">{event.city}</span>
                        </div>
                        <div className="bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-bold">
                          {formatPrice(event.price)}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
             ) : (
              <div className="col-span-full text-center py-10 text-gray-500">
                Aucun événement trouvé pour cette catégorie.
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default UpcomingEvents;
