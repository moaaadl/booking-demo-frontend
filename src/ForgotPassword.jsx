import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CountUp from '@/components/CountUp';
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

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setToast(null);

    try {
      // eslint-disable-next-line no-unused-vars
      const res = await api.post('/forgot-password', { email });
      setSuccess(true);
      setToast({ type: 'success', message: 'Lien de réinitialisation envoyé ! Vérifiez vos emails.' });
    } catch (err) {
      if (err.response?.data?.message) {
        setToast({ type: 'error', message: err.response.data.message });
      } else {
        setToast({ type: 'error', message: 'Une erreur est survenue lors de l\'envoi de la demande.' });
      }
    } finally {
      setLoading(false);
    }
  };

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
              Mot de passe oublié
            </h1>
            <p className="text-gray-400 text-sm">
              Entrez votre adresse email, et nous vous enverrons un lien pour réinitialiser votre mot de passe.
            </p>
          </div>

          {success ? (
            <div className="p-4 bg-green-50 text-green-700 rounded-xl text-sm mb-6 border border-green-100 flex items-start gap-3">
              <div className="mt-0.5"><CheckIcon /></div>
              <div>
                <p className="font-semibold mb-1">Lien envoyé avec succès</p>
                <p className="text-green-600/90 text-xs">Un email contenant les instructions pour réinitialiser votre mot de passe a été envoyé à <b>{email}</b>. Le lien expirera dans 60 minutes.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 block">Adresse e-mail</label>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@eventify.ma"
                  required
                  className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800"
                />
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
                    Envoyer le lien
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
          )}

          <p className="mt-8 text-center text-xs text-gray-400">
            Je me souviens de mon mot de passe.{' '}
            <Link to="/login" className="text-[#0088FF] font-bold hover:underline">Retour à la connexion</Link>
          </p>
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
              SÉCURITÉ EVENTIFY
            </div>

            <h2 className="text-white text-5xl font-bold leading-[1.1] max-w-md tracking-tight">
              Vos données sont en sécurité.
            </h2>

            <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
              Récupérez l'accès à votre compte en toute sécurité pour continuer à gérer vos événements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
