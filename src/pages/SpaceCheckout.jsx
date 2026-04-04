import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import httpClient from "@/lib/api";
import {
  ShieldCheck,
  Info,
  MapPin,
  Calendar,
  Clock,
  Users,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_KEY);

// ─── Toast icons (same as Login) ─────────────────────────────────────────────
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

// ─── Toast — exact Login style ────────────────────────────────────────────────
const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <div
      className="fixed right-7 top-15 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[999]"
      style={{ animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)" }}
    >
      {toast.type === "success" ? <CheckIcon /> : <XIcon />}
      {toast.message}
    </div>
  );
};

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: "15px",
      fontFamily: '"Inter", system-ui, sans-serif',
      fontWeight: "600",
      color: "#111827",
      letterSpacing: "0.01em",
      "::placeholder": { color: "#9CA3AF", fontWeight: "400" },
    },
    invalid: { color: "#EF4444", iconColor: "#EF4444" },
  },
  hidePostalCode: true,
};

// ─── Stripe card form ─────────────────────────────────────────────────────────
const StripeForm = ({ total, reservationId, setToast, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);

    try {
      const intentRes = await httpClient.post("/payment/intent", {
        reservation_id: reservationId,
        type: "space",
      });
      const { client_secret } = intentRes.data;

      const { error, paymentIntent } = await stripe.confirmCardPayment(
        client_secret,
        {
          payment_method: { card: elements.getElement(CardElement) },
        },
      );

      if (error) {
        setToast({ type: "error", message: error.message });
        return;
      }

      if (paymentIntent.status === "succeeded") {
        await httpClient.post('/payment/stripe/confirm', {
          payment_intent_id: paymentIntent.id,
          reservation_id: reservationId,
          type: 'space',
        });
        
        setToast({
          type: "success",
          message: "Paiement réussi ! Votre espace est confirmé.",
        });
        onSuccess();
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Une erreur est survenue lors du paiement.";
      setToast({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Stripe CardElement */}
      <div>
        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
          Informations de carte
        </label>
        <div className="w-full px-5 py-4 bg-[#F9FAFB] border border-gray-200 rounded-2xl focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/10 transition-all cursor-text">
          <CardElement options={CARD_ELEMENT_OPTIONS} />
        </div>

        {/* Card brand logos */}
        <div className="flex items-center gap-2 mt-3">
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmf5rQoOt87qU25VDboIWw9KtxP0rfs6XSqw&s"
            alt="Visa"
            className="h-6 rounded object-contain opacity-80"
          />
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
            alt="Mastercard"
            className="h-5 object-contain opacity-80"
          />
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/3/30/American_Express_logo.svg"
            alt="AMEX"
            className="h-5 object-contain opacity-70"
          />
          <span className="ml-auto text-[10px] font-black text-gray-300 uppercase tracking-widest flex items-center gap-1">
            <LockKeyhole className="w-2.5 h-2.5" /> SSL Sécurisé
          </span>
        </div>

        <p className="text-[10px] text-gray-400 mt-1.5 font-medium">
          Test :{" "}
          <span className="font-mono font-bold text-gray-600">
            4242 4242 4242 4242
          </span>{" "}
          — 12/26 — 123
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting || !stripe}
        className="w-full h-14 bg-[#006AFF] hover:bg-blue-700 active:scale-[0.98] text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 disabled:opacity-70 mt-2"
      >
        {submitting ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <LockKeyhole className="w-4 h-4" /> Payer{" "}
            {total.toLocaleString("fr-FR")} MAD
          </>
        )}
      </button>
    </form>
  );
};

// ─── PayPal form ──────────────────────────────────────────────────────────────
const PayPalForm = ({ total, reservationId, setToast, onSuccess }) => {
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3 p-4 bg-[#003087]/5 border border-[#003087]/10 rounded-2xl mb-4">
        <Info className="w-4 h-4 text-[#003087] mt-0.5 shrink-0" />
        <p className="text-xs font-medium text-[#003087]/80 leading-relaxed">
          Vous allez utiliser le service sécurisé de PayPal pour finaliser votre commande en USD.
        </p>
      </div>

      {submitting && (
        <div className="flex justify-center p-4">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* The "sb" client-id is PayPal's generic sandbox testing ID if you haven't put yours in .env yet */}
      <PayPalScriptProvider options={{ 
        "client-id": import.meta.env.VITE_PAYPAL_CLIENT_ID || "sb", 
        currency: "USD",
        "disable-funding": "card,credit,paylater,venmo"
      }}>
        <PayPalButtons
          fundingSource="paypal"
          style={{ layout: "vertical", shape: "rect", color: "blue", label: "pay" }}
          disabled={submitting}
          createOrder={async () => {
            try {
              const res = await httpClient.post('/payment/paypal/create', {
                reservation_id: reservationId,
                type: "space"
              });
              
              if (res.data?.error) {
                console.error('PayPal Order Creation Error:', res.data);
                setToast({ type: "error", message: res.data.error || "Erreur lors de la préparation PayPal." });
                throw new Error(res.data.error);
              }
              
              return res.data.id;
            } catch (err) {
              console.error('PayPal createOrder error:', err);
              const errorMsg = err.response?.data?.error || err.response?.data?.message || "Erreur lors de la préparation PayPal.";
              setToast({ type: "error", message: errorMsg });
              throw err;
            }
          }}
          onApprove={async (data, actions) => {
            setSubmitting(true);
            try {
              const captureRes = await httpClient.post('/payment/paypal/capture', {
                order_id: data.orderID,
                reservation_id: reservationId,
                type: "space"
              });
              
              if (captureRes.data?.error || captureRes.data?.status === 'error') {
                console.error('PayPal Capture Error:', captureRes.data);
                setToast({ type: "error", message: captureRes.data.message || "Erreur lors de la capture du paiement." });
                return;
              }
              
              setToast({ type: "success", message: "Paiement PayPal réussi !" });
              onSuccess();
            } catch (err) {
              console.error('PayPal onApprove error:', err);
              const errorMsg = err.response?.data?.error || err.response?.data?.message || "Erreur lors de la capture du paiement.";
              setToast({ type: "error", message: errorMsg });
            } finally {
              setSubmitting(false);
            }
          }}
          onError={(err) => {
            console.error('PayPal onError:', err);
            setToast({ type: "error", message: "Le paiement a été annulé ou a échoué." });
          }}
        />
      </PayPalScriptProvider>
    </div>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────
const SpaceCheckout = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { startDate, duration, reservationId } = location.state || {};

  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  // Auto-dismiss toast after 3 s — same as Login
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!reservationId) {
      setToast({
        type: "error",
        message: "Veuillez recommencer depuis la page de l'espace.",
      });
      setTimeout(() => navigate(-1), 1500);
      return;
    }
    const fetchSpace = async () => {
      try {
        const res = await httpClient.get(`/spaces/${id}`);
        setSpace(res.data?.data || res.data);
      } catch {
        setSpace({
          title: "Espace privé",
          city: "Casablanca, Maroc",
          price_per_day: "450",
          imageUrl:
            "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1600",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchSpace();
  }, [id, reservationId, navigate]);

  const total = parseFloat(space?.price_per_day || 0) * (duration || 1) + 20;

  const handleSuccess = () => {
    setProcessingPayment(true);
    // Simulate a brief loading period to show nice animation
    setTimeout(() => {
      setProcessingPayment(false);
      setShowModal(true);
    }, 1500);
  };

  if (loading || !space) {
    return (
      <div className="h-screen flex flex-col bg-[#FAFAFB]">
        <Navbar />
        <main className="flex-1 overflow-y-auto pt-10">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 h-80 bg-white rounded-[32px] border border-gray-100 animate-pulse" />
            <div className="lg:col-span-7 h-80 bg-white rounded-[32px] border border-gray-100 animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#FAFAFB] font-sans overflow-hidden">
      <Navbar />
      <Toast toast={toast} />

      <main className="flex-1 overflow-y-auto flex flex-col pt-10">
        <div className="flex-1 max-w-6xl w-full mx-auto px-6 pb-20 card-fade-in">
          {/* Page header */}
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-black text-gray-900 mb-2">
              Finaliser votre réservation
            </h1>
            <p className="text-gray-400 font-medium">
              Choisissez votre mode de paiement et confirmez
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* ── Left: Space summary ── */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm p-8">
                <img
                  src={
                    space.cover_image ||
                    (space.photos?.length > 0 ? space.photos[0] : null) ||
                    space.imageUrl ||
                    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1600"
                  }
                  alt={space.title}
                  className="w-full h-48 object-cover rounded-2xl mb-6"
                />

                <h2 className="text-xl font-black text-gray-900 mb-1">
                  {space.title}
                </h2>
                <div className="flex items-center text-gray-400 text-sm font-medium mb-8">
                  <MapPin className="w-3.5 h-3.5 mr-1" />
                  <span>{space.city}</span>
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
                        : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center text-gray-400 font-medium">
                      <Clock className="w-4 h-4 mr-2 text-blue-500" />
                      Durée
                    </div>
                    <span className="text-gray-900 font-bold">
                      {duration || 1}{" "}
                      {(duration || 1) > 1 ? "journées" : "journée"} complète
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

                {/* Pricing breakdown */}
                <div className="space-y-2 mb-6 p-4 bg-gray-50 rounded-2xl">
                  <div className="flex justify-between text-sm text-gray-500 font-medium">
                    <span>
                      {parseFloat(space.price_per_day || 0).toLocaleString(
                        "fr-FR",
                      )}{" "}
                      MAD × {duration || 1} jour{(duration || 1) > 1 ? "s" : ""}
                    </span>
                    <span>
                      {(
                        parseFloat(space.price_per_day || 0) * (duration || 1)
                      ).toLocaleString("fr-FR")}{" "}
                      MAD
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500 font-medium">
                    <span>Frais de service</span>
                    <span>20 MAD</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between items-center">
                    <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                      Total
                    </span>
                    <span className="text-2xl font-black text-[#006AFF]">
                      {total.toLocaleString("fr-FR")} MAD
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-[#F8FBFF] p-4 rounded-2xl border border-blue-50/50">
                  <ShieldCheck className="w-5 h-5 text-[#006AFF] shrink-0" />
                  <p className="text-[11px] font-bold text-gray-500 leading-tight">
                    Paiement 100% sécurisé — SSL chiffré
                  </p>
                </div>
              </div>
            </div>

            {/* ── Right: Payment panel ── */}
            <div className="lg:col-span-7 bg-white rounded-[32px] border border-gray-100 shadow-sm p-8">
              <h2 className="text-xl font-black text-gray-900 mb-6">
                Méthode de paiement
              </h2>

              {/* ── Payment method selector ── */}
              <div className="grid grid-cols-2 gap-3 mb-8">
                {/* Stripe / Card */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("stripe")}
                  className={`relative flex flex-col items-start gap-3 p-5 rounded-2xl border-2 transition-all duration-200 text-left ${
                    paymentMethod === "stripe"
                      ? "border-[#635bff] bg-[#635bff]/5 shadow-sm"
                      : "border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50/50"
                  }`}
                >
                  <div
                    className={`absolute top-4 right-4 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                      paymentMethod === "stripe"
                        ? "border-[#635bff]"
                        : "border-gray-300"
                    }`}
                  >
                    {paymentMethod === "stripe" && (
                      <div className="w-2 h-2 bg-[#635bff] rounded-full" />
                    )}
                  </div>

                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      paymentMethod === "stripe"
                        ? "bg-[#635bff]/10"
                        : "bg-gray-100"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                      <rect
                        x="1"
                        y="4"
                        width="22"
                        height="16"
                        rx="3"
                        stroke={
                          paymentMethod === "stripe" ? "#635bff" : "#9CA3AF"
                        }
                        strokeWidth="2"
                      />
                      <path
                        d="M1 10h22"
                        stroke={
                          paymentMethod === "stripe" ? "#635bff" : "#9CA3AF"
                        }
                        strokeWidth="2"
                      />
                    </svg>
                  </div>

                  <div>
                    <p
                      className={`text-sm font-black leading-tight ${paymentMethod === "stripe" ? "text-[#635bff]" : "text-gray-900"}`}
                    >
                      Carte bancaire
                    </p>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">
                      Visa, Mastercard, AMEX
                    </p>
                  </div>
                </button>

                {/* PayPal */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("paypal")}
                  className={`relative flex flex-col items-start gap-3 p-5 rounded-2xl border-2 transition-all duration-200 text-left ${
                    paymentMethod === "paypal"
                      ? "border-[#003087] bg-[#003087]/5 shadow-sm"
                      : "border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50/50"
                  }`}
                >
                  <div
                    className={`absolute top-4 right-4 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                      paymentMethod === "paypal"
                        ? "border-[#003087]"
                        : "border-gray-300"
                    }`}
                  >
                    {paymentMethod === "paypal" && (
                      <div className="w-2 h-2 bg-[#003087] rounded-full" />
                    )}
                  </div>

                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      paymentMethod === "paypal"
                        ? "bg-[#003087]/10"
                        : "bg-gray-100"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                      <path
                        d="M19.5 8.5c0 4.5-3 6.5-7 6.5H11L9.5 20H6L8.5 5H15c2.5 0 4.5 1.5 4.5 3.5z"
                        stroke={
                          paymentMethod === "paypal" ? "#003087" : "#9CA3AF"
                        }
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>

                  <div>
                    <p
                      className={`text-sm font-black leading-tight ${paymentMethod === "paypal" ? "text-[#003087]" : "text-gray-900"}`}
                    >
                      PayPal
                    </p>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">
                      Payer via votre compte
                    </p>
                  </div>
                </button>
              </div>

              {/* ── Animated form panels ── */}
              <div className="min-h-[260px]">
                {paymentMethod === "stripe" ? (
                  <div key="stripe" style={{ animation: "fadeIn 0.25s ease" }}>
                    <Elements stripe={stripePromise}>
                      <StripeForm
                        total={total}
                        reservationId={reservationId}
                        setToast={setToast}
                        onSuccess={handleSuccess}
                      />
                    </Elements>
                  </div>
                ) : (
                  <div key="paypal" style={{ animation: "fadeIn 0.25s ease" }}>
                    <PayPalForm
                      total={total}
                      reservationId={reservationId}
                      setToast={setToast}
                      onSuccess={() => setShowModal(true)}
                    />
                  </div>
                )}
              </div>

              <p className="text-center text-[10px] text-gray-400 mt-6 leading-relaxed font-medium">
                En procédant, vous acceptez nos{" "}
                <span className="text-gray-700 font-bold cursor-pointer hover:underline">
                  Conditions
                </span>{" "}
                et notre{" "}
                <span className="text-gray-700 font-bold cursor-pointer hover:underline">
                  Politique de confidentialité
                </span>
              </p>
            </div>
          </div>
        </div>
        <Footer />
      </main>

      {/* ── Processing Payment Modal ── */}
      {processingPayment && (
        <div className="fixed inset-0 z-50 bg-[#1a1a1a]/90 backdrop-blur-md flex flex-col items-center justify-center p-4">
          <div className="text-center">
            <div className="relative mb-8">
              <div className="w-20 h-20 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto" />
              <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-r-blue-500 rounded-full animate-spin mx-auto" style={{ animationDuration: '1s', animationDirection: 'reverse' }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">
              Traitement du paiement...
            </h2>
            <p className="text-white/70 text-sm md:text-base font-medium max-w-md mx-auto">
              Veuillez patienter pendant que nous confirmons votre réservation
            </p>
          </div>
        </div>
      )}

      {/* ── Success modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-[#1a1a1a]/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
          <div
            className="bg-white rounded-3xl p-10 max-w-md w-full text-center shadow-2xl"
            style={{ animation: "fadeIn 0.3s ease" }}
          >
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9 text-green-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">
              Réservation confirmée !
            </h2>
            <p className="text-gray-400 text-sm font-medium mb-2">
              Votre espace a été réservé avec succès. Un email de confirmation
              vous a été envoyé.
            </p>
            <div className="flex flex-col gap-1 my-6 p-4 bg-gray-50 rounded-2xl text-sm">
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Date de début</span>
                <span className="font-bold text-gray-900">
                  {startDate
                    ? new Date(startDate).toLocaleDateString("fr-FR")
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Durée</span>
                <span className="font-bold text-gray-900">
                  {duration || 1} jour{(duration || 1) > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex justify-between text-gray-500 font-medium border-t border-gray-200 pt-2 mt-1">
                <span>Total payé</span>
                <span className="font-black text-[#006AFF]">
                  {total.toLocaleString("fr-FR")} MAD
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate("/mes-reservations")}
                className="flex-1 h-12 bg-[#006AFF] hover:bg-blue-700 text-white font-bold rounded-xl transition-colors text-sm"
              >
                Mes réservations
              </button>
              <button
                onClick={() => navigate("/")}
                className="flex-1 h-12 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl transition-colors text-sm"
              >
                Accueil
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>
    </div>
  );
};

export default SpaceCheckout;
