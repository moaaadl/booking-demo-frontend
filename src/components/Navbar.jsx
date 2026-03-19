import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '@/lib/api';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem('token'));
  }, [location]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post('/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setIsLoggedIn(false);
      setLoggingOut(false);
      navigate('/login');
    }
  };

  const navLinks = [
    { label: 'Accueil', path: '/' },
    { label: 'Historique', path: '/historique' },
    { label: 'Profil', path: '/profile' },
  ];

  return (
    <nav className="w-full bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="text-[17px] font-extrabold tracking-tight text-slate-900" style={{ fontStyle: 'italic' }}>
              Eventify
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(({ label, path }) => (
              <Link
                key={path}
                to={path}
                className={`text-[13px] font-medium transition-colors duration-200 relative py-1 ${
                  isActive(path)
                    ? 'text-slate-900'
                    : 'text-gray-400 hover:text-slate-700'
                }`}
              >
                {label}
                {isActive(path) && (
                  <span className="absolute -bottom-[19px] left-0 right-0 h-[2px] bg-slate-900 rounded-full" />
                )}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button className="text-gray-400 hover:text-slate-700 transition-colors duration-200 p-1.5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.3-4.3"/>
              </svg>
            </button>

            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-2 text-[13px] font-medium text-red-500 hover:text-red-600 transition-colors duration-200 disabled:opacity-50"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                {loggingOut ? 'Déconnexion...' : 'Déconnexion'}
              </button>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 text-[13px] font-medium text-[#0088FF] hover:text-[#0066CC] transition-colors duration-200"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Connexion
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
