import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CountUp from "@/components/CountUp";
import api, { setAuthToken } from "@/lib/api";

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
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [toast, setToast] = useState(null);
  const hasRun = useRef(false);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const code = searchParams.get("code");

    if (code) {
      api.post("/auth/google/verify", { code })
        .then((response) => {
          const { token, user } = response.data;
          
          if (token && user) {
            setAuthToken(token);
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));
            window.dispatchEvent(new Event("authChanged"));
            
            let redirectPath = "/";
            const role = user.role;
            if (role === "admin") redirectPath = "/admin";
            else if (role === "organisateur") redirectPath = "/organisateur";

            setStatus("success");
            setToast({ type: "success", message: "Connexion réussie !" });
            
            // Short delay exactly like Login.jsx before redirecting
            setTimeout(() => navigate(redirectPath, { replace: true }), 1000);
          } else {
            throw new Error("Invalid response");
          }
        })
        .catch(() => {
          setStatus("error");
          setToast({ type: "error", message: "Échec de l'authentification avec Google." });
          setTimeout(() => navigate("/login", { replace: true }), 1500);
        });
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus("error");
      setToast({ type: "error", message: "Aucun code d'authentification trouvé." });
      setTimeout(() => navigate("/login", { replace: true }), 1500);
    }
  }, [searchParams, navigate]);

  return (
    <div className="flex h-screen bg-white text-gray-900 overflow-hidden">
      {/* Toast Notification EXACTLY like Login.jsx */}
      {toast && (
        <div
          className="fixed left-7 top-5 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[999]"
          style={{ animation: "slideInLeft 0.35s cubic-bezier(0.16, 1, 0.3, 1)" }}
        >
          {toast.type === "success" ? <CheckIcon /> : <XIcon />}
          {toast.message}
        </div>
      )}

      {/* Left Panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-8 md:px-16">
        <div className="w-full max-w-[380px]">
          {/* Logo */}
          <div className="mb-8 flex justify-center w-full">
            <Link to="/" className="flex items-center gap-2 group">
              <img
                src="/images/eventify-logo.svg"
                alt="Eventify"
                className="w-8 h-8 transition-transform duration-300 group-hover:scale-110"
              />
              <span
                className="text-[22px] font-semibold text-gray-900 tracking-[-0.025em]"
                style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}
              >
                Eventify
              </span>
            </Link>
          </div>

          <div className="flex flex-col items-center justify-center space-y-5 text-center my-10">
            {status === "loading" && (
              <>
                <svg className="animate-spin h-8 w-8 text-[#0088FF]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-gray-900">Patientez un instant</h2>
                  <p className="text-sm text-gray-500 font-medium tracking-tight">Vérification sécurisée via Google...</p>
                </div>
              </>
            )}

            {status !== "loading" && (
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                    {status === "success" ? "Accès accordé" : "Accès refusé"}
                  </h2>
                  <p className="text-sm font-medium tracking-tight text-gray-500">
                    Redirection en cours...
                  </p>
                </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Dark Panel EXACTLY like Login.jsx */}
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
              PLATEFORME #1 AU MAROC
            </div>

            <h2 className="text-white text-5xl font-bold leading-[1.1] max-w-md tracking-tight">
              Créez des moments inoubliables.
            </h2>

            <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
              Gérez vos événements, réservations et revenus — tout en un seul endroit.
            </p>

            <div className="flex gap-10 pt-5 border-t border-white/10">
              {[
                { value: 48, suffix: "", label: "Événements", delay: 0 },
                { value: 120, suffix: "+", label: "Utilisateurs", delay: 0.2 },
                { value: 3, suffix: "", label: "Villes", delay: 0.4 },
              ].map(({ value, suffix, label, delay }) => (
                <div key={label} className="space-y-0.5">
                  <div className="text-white text-2xl font-bold">
                    <CountUp
                      from={0}
                      to={value}
                      duration={1.5}
                      delay={delay}
                      className="text-white text-2xl font-bold"
                    />
                    {suffix}
                  </div>
                  <div className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoogleCallback;
