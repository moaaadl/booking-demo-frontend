import React from 'react';

const EventDetails = ({ event }) => {
  // Mock fallback data in case event is not provided
  const data = event || {
    title: "Festival de Musique d'Été",
    description: "Rejoignez-nous pour une journée inoubliable de musique, de gastronomie et de divertissement ! Le Festival de Musique d'Été réunit des artistes du monde entier pour un spectacle en plein air exceptionnel. Vivez des performances live sur plusieurs scènes, savourez des plats délicieux des vendeurs locaux et créez des souvenirs qui dureront toute une vie.",
    date: "15 Mars 2026",
    time: "14h00 – 23h00",
    locationName: "Central Park",
    locationCity: "New York, NY",
    ticketsAvailable: 245,
    price: 89,
    lat: 40.7812,
    lng: -73.9665,
    imageUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=2670&auto=format&fit=crop"
  };

  const mapDirectionUrl = `https://www.google.com/maps/dir/?api=1&destination=${data.lat},${data.lng}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${data.lat},${data.lng}&z=15&output=embed`;

  return (
    <div className="max-w-[700px] w-full mx-auto bg-white rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-gray-100 my-10">
      {/* Cover Image & Price Badge */}
      <div className="relative h-[300px] w-full">
        <img 
          src={data.imageUrl} 
          alt={data.title} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-xl text-sm font-semibold tracking-wide">
          À partir de {data.price} $
        </div>
      </div>

      <div className="p-8 md:p-10">
        {/* Title */}
        <h1 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>
          {data.title}
        </h1>

        {/* Description */}
        <p className="text-slate-500 text-[15px] leading-relaxed mb-8">
          {data.description}
        </p>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Date */}
          <div className="bg-[#F8F9FB] p-5 rounded-2xl border border-gray-50 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Quand</span>
            </div>
            <p className="font-bold text-slate-800 text-sm">{data.date}</p>
            <p className="text-xs text-slate-500 mt-0.5">{data.time}</p>
          </div>

          {/* Location */}
          <div className="bg-[#F8F9FB] p-5 rounded-2xl border border-gray-50 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Où</span>
            </div>
            <p className="font-bold text-slate-800 text-sm">{data.locationName}</p>
            <p className="text-xs text-slate-500 mt-0.5">{data.locationCity}</p>
          </div>

          {/* Tickets */}
          <div className="bg-[#F8F9FB] p-5 rounded-2xl border border-gray-50 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Places</span>
            </div>
            <p className="font-bold text-slate-800 text-sm">{data.ticketsAvailable} restantes</p>
            <div className="mt-1.5 inline-flex items-center bg-green-100/50 text-green-600 px-2.5 py-0.5 rounded-full text-[10px] font-bold w-fit">
              Disponible
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="relative w-full h-[180px] rounded-2xl overflow-hidden mb-8 border border-gray-200">
          <iframe 
            src={mapEmbedUrl}
            className="absolute inset-0 w-full h-full"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Event Map"
          ></iframe>
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm shadow-sm rounded-lg hover:shadow-md transition-shadow">
            <a 
              href={mapDirectionUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-3 py-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0088FF]"
            >
              Open In Maps 
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
            </a>
          </div>
        </div>

        {/* CTA Button */}
        <button className="w-full py-4 bg-[#0088FF] hover:bg-[#0077EE] active:bg-[#0066DD] text-white rounded-[16px] font-bold text-[15px] shadow-lg shadow-blue-100 transition-all duration-200 flex items-center justify-center gap-2 group">
          Réserver des billets
          <svg
            className="transition-transform duration-200 group-hover:translate-x-1"
            width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          >
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>

      </div>
    </div>
  );
};

export default EventDetails;
