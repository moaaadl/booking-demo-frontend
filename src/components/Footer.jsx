import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="w-full bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img src="/images/eventify-logo.svg" alt="Eventify" className="w-6 h-6" />
              <span className="text-[18px] font-bold tracking-tight text-gray-900">Eventify.</span>
            </div>
            <p className="text-[13px] text-gray-400 leading-relaxed max-w-[200px]">
              La plateforme de référence pour les expériences culturelles et les espaces de travail d'exception au Maroc.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Navigation</p>
            <ul className="space-y-3">
              {[
                { label: 'Accueil', to: '/' },
                { label: 'Espaces', to: '/explore' },
                { label: 'Réservations', to: '/mes-reservations' },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-[13px] text-gray-500 hover:text-gray-900 transition-colors font-medium">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Légal */}
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Légal</p>
            <ul className="space-y-3">
              {[
                { label: 'Confidentialité', to: '#' },
                { label: 'Conditions', to: '#' },
                { label: 'Contact', to: '#' },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-[13px] text-gray-500 hover:text-gray-900 transition-colors font-medium">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Région */}
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Région</p>
            <button className="flex items-center gap-2 text-[13px] text-gray-500 hover:text-gray-900 transition-colors font-medium">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
              Maroc — MAD
            </button>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[12px] text-gray-400">© {new Date().getFullYear()} Eventify. Casablanca à Minuit.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
