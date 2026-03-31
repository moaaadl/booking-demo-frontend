import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import CountUp from "@/components/CountUp";
import { setAuthToken } from "@/lib/api";
import { loginUser } from "@/services/authService";

const CheckIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#34D399"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

const XIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#F87171"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ email: "", password: "" });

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
    setLoading(true);
    setToast(null);

    try {
      const { token, user } = await loginUser(form);
      setAuthToken(token || "");
      localStorage.setItem("token", token || "");
      localStorage.setItem("user", JSON.stringify(user || {}));
      window.dispatchEvent(new Event("authChanged"));
      setToast({ type: "success", message: "Connexion réussie !" });

      const role = user?.role;
      const redirectPath =
        role === "admin"
          ? "/admin"
          : role === "organisateur"
            ? "/organisateur"
            : "/";
      setTimeout(() => navigate(redirectPath), 1000);
    } catch (err) {
      if (err.status === 401) {
        setToast({
          type: "error",
          message: "Email ou mot de passe incorrect.",
        });
      } else {
        setToast({
          type: "error",
          message: err.message || "Une erreur est survenue.",
        });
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
          style={{
            animation: "slideInLeft 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {toast.type === "success" ? <CheckIcon /> : <XIcon />}
          {toast.message}
        </div>
      )}

      <div className="flex-1 flex flex-col justify-center items-center px-8 md:px-16">
        <div className="w-full max-w-[380px]">
          <div className="mb-8">
            <Link to="/" className="flex items-center gap-2 group">
              <img
                src="/images/eventify-logo.svg"
                alt="Eventify"
                className="w-7 h-7 transition-transform duration-300 group-hover:scale-110"
              />
              <span
                className="text-[20px] font-semibold text-gray-900 tracking-[-0.025em]"
                style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif" }}
              >
                Eventify
              </span>
            </Link>
          </div>

          <div className="mb-7">
            <h1 className="text-[2rem] font-bold text-slate-900 leading-tight tracking-tight mb-1">
              Bienvenue
            </h1>
            <p className="text-gray-400 text-sm">
              Connectez-vous à votre espace Eventify.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 block">
                Adresse e-mail
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="nom@eventify.ma"
                required
                className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-gray-500">
                  Mot de passe
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] font-semibold text-[#0088FF] hover:underline"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="remember"
                className="w-3.5 h-3.5 rounded border-gray-200 text-blue-500 focus:ring-blue-200 cursor-pointer accent-[#0088FF]"
              />
              <label
                htmlFor="remember"
                className="text-xs text-gray-500 cursor-pointer select-none"
              >
                Se souvenir de moi
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#0088FF] hover:bg-[#0077EE] active:bg-[#0066DD] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100 transition-all duration-200 flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              ) : (
                <>
                  Se connecter
                  <svg
                    className="transition-transform duration-200 group-hover:translate-x-1"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-4 bg-white text-gray-300 font-medium tracking-wide uppercase">
                ou
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/google/redirect`;
            }}
            className="w-full py-3 border border-gray-100 bg-white flex items-center justify-center gap-3 rounded-xl font-semibold text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-200 transition-all duration-200 shadow-sm"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94L5.84 14.1z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            Continuer avec Google
          </button>

          <p className="mt-6 text-center text-xs text-gray-400">
            Pas encore de compte ?{" "}
            <Link
              to="/register"
              className="text-[#0088FF] font-bold hover:underline"
            >
              Créer un compte
            </Link>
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
              PLATEFORME #1 AU MAROC
            </div>

            <h2 className="text-white text-5xl font-bold leading-[1.1] max-w-md tracking-tight">
              Créez des moments inoubliables.
            </h2>

            <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
              Gérez vos événements, réservations et revenus — tout en un seul
              endroit.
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

export default Login;
