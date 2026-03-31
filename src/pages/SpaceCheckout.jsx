import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import httpClient from "@/lib/api";
import {
  CreditCard,
  Wallet,
  ShieldCheck,
  ArrowRight,
  Info,
  MapPin,
  Calendar,
  Clock,
  Users,
} from "lucide-react";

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

const SpaceCheckout = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { startDate, duration, reservationId } = location.state || {}; // On récupère les données passées

  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Form states
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiration, setExpiration] = useState("");
  const [cvc, setCvc] = useState("");
  const [paypalEmail, setPaypalEmail] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!reservationId) {
      setToast({ type: "error", message: "Veuillez recommencer depuis la page de l'espace" });
      setTimeout(() => navigate(-1), 100);
    }
  }, [reservationId, navigate]);

  useEffect(() => {
    const fetchSpace = async () => {
      try {
        const response = await httpClient.get(`/spaces/${id}`);
        setSpace(response.data?.data || response.data);
      } catch {
        // Fallback mock if API fails for demo
        setSpace({
          title: "Chambre Privée - Maarif",
          city: "Casablanca, Maroc",
          price_per_day: "450",
          imageUrl:
            "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1600",
          address: "2 Boulevard de la Libération, Maarif",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchSpace();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        payment_method: paymentMethod,
        ...(paymentMethod === "card"
          ? {
              card_name: cardName,
              card_number: cardNumber.replace(/\s/g, ""),
              expiration: expiration,
              cvc: cvc,
            }
          : {
              paypal_email: paypalEmail,
            }),
      };

      const response = await httpClient.post(
        `/space-reservations/${reservationId}/checkout`,
        payload,
      );
      setToast({
        type: "success",
        message: response.data?.message || "Paiement réussi !",
      });
      setTimeout(() => navigate("/"), 2000);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Une erreur est survenue lors du paiement. Veuillez réessayer.";
      setError(msg);
      setToast({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !space) {
    return (
      <div className="h-screen flex flex-col bg-[#FAFAFB]">
        <Navbar />
        <main className="flex-1 overflow-y-auto pt-10">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-10">
              <div className="h-8 bg-gray-100 rounded-xl w-80 mx-auto relative overflow-hidden mb-3"><div className="skeleton-shimmer" /></div>
              <div className="h-4 bg-gray-100 rounded-md w-96 mx-auto relative overflow-hidden"><div className="skeleton-shimmer" /></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5">
                <div className="bg-white rounded-[32px] border border-gray-100 p-8 space-y-6">
                  <div className="h-48 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="h-6 bg-gray-100 rounded-lg w-[70%] relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="h-4 bg-gray-100 rounded-md w-40 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="space-y-3 mt-4">
                    <div className="h-4 bg-gray-100 rounded w-full relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                    <div className="h-4 bg-gray-100 rounded w-full relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                    <div className="h-4 bg-gray-100 rounded w-full relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-7">
                <div className="bg-white rounded-[32px] border border-gray-100 p-8 space-y-6">
                  <div className="h-6 bg-gray-100 rounded-lg w-48 relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="h-20 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                    <div className="h-20 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  </div>
                  <div className="space-y-4">
                    <div className="h-14 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                    <div className="h-14 bg-gray-100 rounded-2xl relative overflow-hidden"><div className="skeleton-shimmer" /></div>
                  </div>
                  <div className="h-14 bg-gray-100 rounded-2xl relative overflow-hidden mt-4"><div className="skeleton-shimmer" /></div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#FAFAFB]">
      <Navbar />

      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
          style={{
            animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {toast.type === "success" ? <CheckIcon /> : <XIcon />}
          {toast.message}
        </div>
      )}

      <main className="flex-1 overflow-y-auto flex flex-col pt-10">
        <div className="flex-1 max-w-6xl w-full mx-auto px-6 pb-20 card-fade-in">
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-black text-gray-900 mb-2">
              Finaliser votre réservation
            </h1>
            <p className="text-gray-400 font-medium">
              Veuillez vérifier les détails et procéder au paiement sécurisé.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column - Summary */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm p-8">
                <img
                  src={
                    space.cover_image ||
                    (space.photos?.length > 0
                      ? space.photos[0]
                      : space.imageUrl) ||
                    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1600"
                  }
                  alt={space.title}
                  className="w-full h-48 object-cover rounded-2xl mb-6"
                />

                <div className="mb-8">
                  <h2 className="text-xl font-black text-gray-900 mb-1">
                    {space.title}
                  </h2>
                  <div className="flex items-center text-gray-400 text-sm font-medium">
                    <MapPin className="w-3.5 h-3.5 mr-1" />
                    <span>{space.city}</span>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center text-gray-400 font-medium">
                      <Calendar className="w-4 h-4 mr-2 text-blue-500" />
                      Date de réservation
                    </div>
                    <span className="text-gray-900 font-bold">
                      {startDate
                        ? new Date(startDate).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "15 Mars 2024"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center text-gray-400 font-medium">
                      <Clock className="w-4 h-4 mr-2 text-blue-500" />
                      Durée
                    </div>
                    <span className="text-gray-900 font-bold">
                      {duration || 1} {duration > 1 ? "journées" : "journée"}{" "}
                      complète
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center text-gray-400 font-medium">
                      <Users className="w-4 h-4 mr-2 text-blue-500" />
                      Voyageurs
                    </div>
                    <span className="text-gray-900 font-bold">2 Personnes</span>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-50 flex justify-between items-end mb-6">
                  <div>
                    <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                      Total
                    </span>
                    <p className="text-gray-400 text-[10px] font-medium mt-0.5">
                      TVA incluse
                    </p>
                  </div>
                  <span className="text-3xl font-black text-[#006AFF]">
                    {(
                      parseFloat(space.price_per_day) * (duration || 1)
                    ).toLocaleString("fr-FR", {
                      minimumFractionDigits: 0,
                    })}{" "}
                    MAD
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-[#F8FBFF] p-4 rounded-2xl border border-blue-50/50">
                  <ShieldCheck className="w-5 h-5 text-[#006AFF] shrink-0" />
                  <p className="text-[11px] font-bold text-gray-500 leading-tight tracking-tight">
                    Paiement 100% sécurisé et protection de vos données
                    personnelles
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Payment Form */}
            <div className="lg:col-span-7 bg-white rounded-[32px] border border-gray-100 shadow-sm p-8">
              <h2 className="text-xl font-black text-gray-900 mb-8">
                Méthode de paiement
              </h2>

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                {/* Payment Methods Radios */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${
                      paymentMethod === "card"
                        ? "border-blue-600 bg-blue-50/30"
                        : "border-gray-50 bg-white hover:border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard
                        className={`w-5 h-5 ${paymentMethod === "card" ? "text-blue-600" : "text-gray-400"}`}
                      />
                      <div className="text-left">
                        <p
                          className={`text-sm font-black ${paymentMethod === "card" ? "text-blue-900" : "text-gray-900"}`}
                        >
                          Carte de crédit
                        </p>
                        <p className="text-[10px] text-gray-400 font-medium">
                          Visa, Mastercard, AMEX
                        </p>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === "card" ? "border-blue-600" : "border-gray-200"}`}
                    >
                      {paymentMethod === "card" && (
                        <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("paypal")}
                    className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${
                      paymentMethod === "paypal"
                        ? "border-blue-600 bg-blue-50/30"
                        : "border-gray-50 bg-white hover:border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Wallet
                        className={`w-5 h-5 ${paymentMethod === "paypal" ? "text-blue-600" : "text-gray-400"}`}
                      />
                      <div className="text-left">
                        <p
                          className={`text-sm font-black ${paymentMethod === "paypal" ? "text-blue-900" : "text-gray-900"}`}
                        >
                          PayPal
                        </p>
                        <p className="text-[10px] text-gray-400 font-medium">
                          Payer via votre compte
                        </p>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === "paypal" ? "border-blue-600" : "border-gray-200"}`}
                    >
                      {paymentMethod === "paypal" && (
                        <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
                      )}
                    </div>
                  </button>
                </div>

                {/* Card Fields */}
                {paymentMethod === "card" && (
                  <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                        Nom sur la carte
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="JEAN DUPONT"
                        value={cardName}
                        onChange={(e) =>
                          setCardName(e.target.value.toUpperCase())
                        }
                        className="w-full h-14 px-5 bg-[#F9FAFB] border border-gray-100 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                        Numéro de carte
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          placeholder="0000 0000 0000 0000"
                          value={cardNumber}
                          onChange={(e) => {
                            let v = e.target.value
                              .replace(/\s/g, "")
                              .replace(/[^0-9]/g, "");
                            if (v.length > 16) v = v.substring(0, 16);
                            let parts = v.match(/.{1,4}/g) || [];
                            setCardNumber(parts.join(" "));
                          }}
                          className="w-full h-14 px-5 bg-[#F9FAFB] border border-gray-100 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-mono tracking-widest"
                        />
                        <div className="absolute right-5 top-1/2 -translate-y-1/2 flex gap-2">
                          <img
                            src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg"
                            alt="Visa"
                            className="h-4 opacity-30"
                          />
                          <img
                            src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                            alt="Mastercard"
                            className="h-4 opacity-30"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                          Expiration MM/YY
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="MM / YY"
                          value={expiration}
                          onChange={(e) => {
                            let v = e.target.value.replace(/[^0-9]/g, "");
                            if (v.length > 4) v = v.substring(0, 4);
                            if (v.length >= 2)
                              v = v.substring(0, 2) + " / " + v.substring(2);
                            setExpiration(v);
                          }}
                          className="w-full h-14 px-5 bg-[#F9FAFB] border border-gray-100 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                          CVC
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={3}
                          placeholder="000"
                          value={cvc}
                          onChange={(e) =>
                            setCvc(e.target.value.replace(/[^0-9]/g, ""))
                          }
                          className="w-full h-14 px-5 bg-[#F9FAFB] border border-gray-100 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-center font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* PayPal Fields */}
                {paymentMethod === "paypal" && (
                  <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                        Adresse email PayPal
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="votre@paypal.com"
                        value={paypalEmail}
                        onChange={(e) => setPaypalEmail(e.target.value)}
                        className="w-full h-14 px-5 bg-[#F9FAFB] border border-gray-100 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
                    <Info className="w-4 h-4 text-red-500 mt-0.5" />
                    <p className="text-xs font-bold text-red-600">{error}</p>
                  </div>
                )}

                <div className="mt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-14 bg-[#006AFF] hover:bg-blue-700 active:scale-[0.98] text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 disabled:opacity-70 group"
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        Procéder au paiement
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>

                  <p className="text-center text-[10px] text-gray-400 mt-5 leading-relaxed font-medium">
                    En cliquant sur "Procéder au paiement", vous acceptez nos{" "}
                    <br />
                    <span className="text-gray-900 font-bold decoration-gray-200 decoration-1 cursor-pointer hover:underline">
                      Conditions
                    </span>{" "}
                    et{" "}
                    <span className="text-gray-900 font-bold decoration-gray-200 decoration-1 cursor-pointer hover:underline">
                      Politique de confidentialité
                    </span>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
};

export default SpaceCheckout;
