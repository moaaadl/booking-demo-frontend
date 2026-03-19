import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useParams } from 'react-router-dom';
import api from '@/lib/api';

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5"/>
  </svg>
);

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18M6 6l12 12"/>
  </svg>
);

const ResetPassword = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  
  const [form, setForm] = useState({
    password: '',
    password_confirmation: ''
  });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      setToast({ type: 'error', message: 'Les mots de passe ne correspondent pas.' });
      return;
    }

    setLoading(true);
    setToast(null);

    try {
      await api.post('/reset-password', {
        token,
        email,
        password: form.password,
        password_confirmation: form.password_confirmation
      });
      setToast({ type: 'success', message: 'Mot de passe réinitialisé avec succès !' });
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      if (err.response?.data?.message) {
        setToast({ type: 'error', message: err.response.data.message });
      } else {
        setToast({ type: 'error', message: 'Une erreur est survenue. Le lien a peut-être expiré.' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F8F9FB]">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-md w-full">
          <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <XIcon />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Lien invalide ou expiré</h2>
          <p className="text-gray-500 text-sm mb-6">
            Le lien de réinitialisation est incomplet ou invalide. Veuillez demander un nouveau lien.
          </p>
          <Link to="/forgot-password" className="inline-block w-full py-3 bg-[#0088FF] text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100 hover:bg-[#0077EE] transition-all">
            Demander un nouveau lien
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white text-gray-900 overflow-hidden">
      {toast && (
        <div
          className="fixed left-7 top-5 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[999]"
          style={{ animation: 'slideInLeft 0.35s cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {toast.type === 'success' ? <CheckIcon /> : <XIcon />}
          {toast.message}
        </div>
      )}

      <div className="flex-1 flex flex-col justify-center items-center px-8 md:px-16">
        <div className="w-full max-w-[380px]">
          <div className="mb-8">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-[#0088FF] rounded-lg flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M2 4a2 2 0 012-2h8a2 2 0 012 2v1.5H2V4zM2 7h12v5a2 2 0 01-2 2H4a2 2 0 01-2-2V7z" fill="white"/>
                </svg>
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900">Eventify</span>
            </div>
          </div>

          <div className="mb-7">
            <h1 className="text-[2rem] font-bold text-slate-900 leading-tight tracking-tight mb-1">
              Nouveau mot de passe
            </h1>
            <p className="text-gray-400 text-sm">
              Saisissez votre nouveau mot de passe (8 caractères minimum).
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 block">Nouveau mot de passe</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  minLength="8"
                  className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 block">Confirmer le mot de passe</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="password_confirmation"
                  value={form.password_confirmation}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  minLength="8"
                  className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirmPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#0088FF] hover:bg-[#0077EE] active:bg-[#0066DD] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100 transition-all duration-200 flex items-center justify-center gap-2 group mt-2"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              ) : (
                <>
                  Réinitialiser le mot de passe
                  <svg
                    className="transition-transform duration-200 group-hover:translate-x-1"
                    width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="hidden lg:flex flex-[1.1] relative bg-slate-900 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('/images/bg-crowd.png')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/60 to-slate-900/20"></div>
        </div>

        <div className="relative z-10 p-12 flex flex-col justify-end h-full">
          <div className="space-y-5">
            <div className="bg-[#0088FF]/90 backdrop-blur-sm text-white text-[10px] font-bold tracking-[0.18em] px-3.5 py-1.5 rounded-lg w-fit">
              NOUVEAU DÉPART
            </div>

            <h2 className="text-white text-5xl font-bold leading-[1.1] max-w-md tracking-tight">
              Bienvenue à nouveau.
            </h2>

            <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
              Choisissez un mot de passe sécurisé et unique, puis reconnectez-vous à votre compte.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
