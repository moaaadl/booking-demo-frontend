import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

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

const GoogleCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const token = searchParams.get('token');
    const user = searchParams.get('user');

    if (token && user) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', user);

      try {
        const parsed = JSON.parse(user);
        const role = parsed.role;
        const redirectPath = role === 'admin' ? '/admin' : role === 'organisateur' ? '/organisateur' : '/';
        
        setToast({ type: "success", message: "Connexion réussie !" });
        setTimeout(() => navigate(redirectPath, { replace: true }), 1000);
      } catch (err) {
        setToast({ type: "success", message: "Connexion réussie !" });
        setTimeout(() => navigate('/', { replace: true }), 1000);
      }
    } else {
      setToast({ type: "error", message: "Échec de l'authentification." });
      setTimeout(() => navigate('/login', { replace: true }), 1200);
    }
  }, [searchParams, navigate]);

  return (
    <div className="flex h-screen items-center justify-center bg-white relative">
      {toast && (
        <div
          className="fixed left-7 top-5 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[999]"
          style={{ animation: "slideInLeft 0.35s cubic-bezier(0.16, 1, 0.3, 1)" }}
        >
          {toast.type === "success" ? <CheckIcon /> : <XIcon />}
          {toast.message}
        </div>
      )}

      <div className="flex flex-col items-center gap-4">
        <svg className="animate-spin h-8 w-8 text-[#0088FF]" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        <p className="text-sm text-gray-400 font-medium">Connexion avec Google en cours...</p>
      </div>
    </div>
  );
};

export default GoogleCallback;
