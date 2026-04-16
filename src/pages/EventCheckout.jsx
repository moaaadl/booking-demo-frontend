import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import httpClient, { resolveStorageUrl } from '@/lib/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  Ticket, ShieldCheck, Info, Minus, Plus,
  CalendarDays, MapPin, CheckCircle2, LockKeyhole,
} from 'lucide-react';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_KEY);

// ─── Toast icons (same as Login) ─────────────────────────────────────────────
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

// ─── Toast component — exact same style as Login ──────────────────────────────
const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <div
      className="fixed right-7 top-15 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[999]"
      style={{ animation: 'slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      {toast.type === 'success' ? <CheckIcon /> : <XIcon />}
      {toast.message}
    </div>
  );
};

// ─── Payment method logos ─────────────────────────────────────────────────────
const PayPalLogo = () => (
  <svg viewBox="0 0 100 28" className="h-5 w-auto" fill="none">
    <text x="0" y="22" fontFamily="Arial" fontWeight="bold" fontSize="22" fill="#003087">Pay</text>
    <text x="34" y="22" fontFamily="Arial" fontWeight="bold" fontSize="22" fill="#009cde">Pal</text>
  </svg>
);

const StripeLogo = () => (
  <svg viewBox="0 0 60 25" className="h-4 w-auto" fill="none">
    <text x="0" y="19" fontFamily="Arial" fontWeight="bold" fontSize="19" fill="#635bff">stripe</text>
  </svg>
);

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '15px',
      fontFamily: '"Inter", system-ui, sans-serif',
      fontWeight: '600',
      color: '#111827',
      letterSpacing: '0.01em',
      '::placeholder': { color: '#9CA3AF', fontWeight: '400' },
    },
    invalid: { color: '#EF4444', iconColor: '#EF4444' },
  },
  hidePostalCode: true,
};

// ─── Free event confirmation form ────────────────────────────────────────────
const FreeEventForm = ({ eventData, quantity, setToast, onSuccess, onQuantityChange }) => {
  const [submitting, setSubmitting] = useState(false);
  const maxSeats = parseInt(eventData.remaining_seats || 10, 10);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const res = await httpClient.post('/reservations', {
        evenement_id: eventData.id,
        nb_tickets: quantity,
        methode_paiement: 'gratuit',
      });
      const reservationData = res.data?.data || res.data;
      setToast({ type: 'success', message: 'Réservation confirmée ! Votre billet est prêt.' });
      onSuccess(reservationData);
    } catch (err) {
      const msg = err.response?.data?.message || 'Une erreur est survenue.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
        <p className="text-sm font-semibold text-emerald-700">Cet événement est gratuit — aucun paiement requis.</p>
      </div>

      {/* Quantity */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
          <Ticket className="w-4 h-4 text-blue-500" />
          Nombre de billets
        </div>
        <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          <button type="button" onClick={() => onQuantityChange(-1)} disabled={quantity <= 1}
            className="w-8 h-8 flex items-center justify-center text-[#006AFF] hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-40">
            <Minus strokeWidth={2.5} className="w-4 h-4" />
          </button>
          <span className="w-10 text-center font-black text-gray-900 text-[15px]">{quantity}</span>
          <button type="button" onClick={() => onQuantityChange(1)} disabled={quantity >= maxSeats}
            className="w-8 h-8 flex items-center justify-center text-[#006AFF] hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-40">
            <Plus strokeWidth={2.5} className="w-4 h-4" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleConfirm}
        disabled={submitting}
        className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-70 mt-2"
      >
        {submitting
          ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          : <><CheckCircle2 className="w-4 h-4" /> Confirmer ma réservation</>
        }
      </button>
    </div>
  );
};

// ─── Inner Stripe form ────────────────────────────────────────────────────────
const StripeForm = ({ eventData, quantity, setToast, onSuccess, onQuantityChange }) => {
  const stripe   = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const price       = parseFloat(eventData.price || 0);
  const totalAmount = price * quantity;
  const maxSeats    = parseInt(eventData.remaining_seats || 10, 10);

  const cancelReservation = async (reservationId) => {
    try {
      await httpClient.delete(`/reservations/${reservationId}/cancel`);
    } catch { /* silent — best effort */ }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);

    let reservationData = null;

    try {
      // 1. Create reservation
      const resResponse = await httpClient.post('/reservations', {
        evenement_id:    eventData.id,
        nb_tickets:      quantity,
        methode_paiement: 'stripe',
      });
      reservationData = resResponse.data?.data || resResponse.data;

      // 2. Get PaymentIntent
      const intentRes = await httpClient.post('/payment/intent', {
        reservation_id: reservationData?.id,
        type:           'event',
      });
      const { client_secret } = intentRes.data;

      // 3. Confirm with Stripe
      const { error, paymentIntent } = await stripe.confirmCardPayment(client_secret, {
        payment_method: { card: elements.getElement(CardElement) },
      });

      if (error) {
        await cancelReservation(reservationData.id);
        setToast({ type: 'error', message: error.message });
        return;
      }

      if (paymentIntent.status === 'succeeded') {
        // 4. Confirm with backend
        await httpClient.post('/payment/stripe/confirm', {
          payment_intent_id: paymentIntent.id,
          reservation_id: reservationData?.id,
          type: 'event',
        });
        setToast({ type: 'success', message: 'Paiement réussi ! Votre billet est confirmé.' });
        onSuccess(reservationData);
      }
    } catch (err) {
      if (reservationData?.id) await cancelReservation(reservationData.id);
      const msg = err.response?.data?.message || 'Une erreur est survenue lors du paiement.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Quantity */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
          <Ticket className="w-4 h-4 text-blue-500" />
          Nombre de billets
        </div>
        <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          <button type="button" onClick={() => onQuantityChange(-1)} disabled={quantity <= 1}
            className="w-8 h-8 flex items-center justify-center text-[#006AFF] hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-40">
            <Minus strokeWidth={2.5} className="w-4 h-4" />
          </button>
          <span className="w-10 text-center font-black text-gray-900 text-[15px]">{quantity}</span>
          <button type="button" onClick={() => onQuantityChange(1)} disabled={quantity >= maxSeats}
            className="w-8 h-8 flex items-center justify-center text-[#006AFF] hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-40">
            <Plus strokeWidth={2.5} className="w-4 h-4" />
          </button>
        </div>
      </div>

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
          <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmf5rQoOt87qU25VDboIWw9KtxP0rfs6XSqw&s"
            alt="Visa" className="h-6 rounded object-contain opacity-80" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
            alt="Mastercard" className="h-5 object-contain opacity-80" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/3/30/American_Express_logo.svg"
            alt="AMEX" className="h-5 object-contain opacity-70" />
          <span className="ml-auto text-[10px] font-black text-gray-300 uppercase tracking-widest flex items-center gap-1">
            <LockKeyhole className="w-2.5 h-2.5" /> SSL Sécurisé
          </span>
        </div>

        <p className="text-[10px] text-gray-400 mt-1.5 font-medium">
          Test : <span className="font-mono font-bold text-gray-600">4242 4242 4242 4242</span> — 12/26 — 123
        </p>
      </div>

      <button type="submit" disabled={submitting || !stripe}
        className="w-full h-14 bg-[#006AFF] hover:bg-blue-700 active:scale-[0.98] text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 disabled:opacity-70 mt-2">
        {submitting
          ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          : <><LockKeyhole className="w-4 h-4" /> Payer {totalAmount.toLocaleString('fr-FR')} MAD</>
        }
      </button>
    </form>
  );
};

// ─── PayPal form ──────────────────────────────────────────────────────────────
const PayPalForm = ({ eventData, quantity, onQuantityChange, setToast, onSuccess }) => {
  const [submitting, setSubmitting] = useState(false);
  const maxSeats = parseInt(eventData.remaining_seats || 10, 10);
  // Track the reservation created during createOrder so we can cancel it on failure
  const pendingReservationRef = useRef(null);

  const cancelPendingReservation = async () => {
    const resv = pendingReservationRef.current;
    if (!resv?.id) return;
    try {
      await httpClient.delete(`/reservations/${resv.id}/cancel`);
    } catch { /* silent — best effort */ }
    pendingReservationRef.current = null;
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Quantity */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
          <Ticket className="w-4 h-4 text-blue-500" />
          Nombre de billets
        </div>
        <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          <button type="button" onClick={() => onQuantityChange(-1)} disabled={quantity <= 1 || submitting}
            className="w-8 h-8 flex items-center justify-center text-[#006AFF] hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-40">
            <Minus strokeWidth={2.5} className="w-4 h-4" />
          </button>
          <span className="w-10 text-center font-black text-gray-900 text-[15px]">{quantity}</span>
          <button type="button" onClick={() => onQuantityChange(1)} disabled={quantity >= maxSeats || submitting}
            className="w-8 h-8 flex items-center justify-center text-[#006AFF] hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-40">
            <Plus strokeWidth={2.5} className="w-4 h-4" />
          </button>
        </div>
      </div>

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
              const resResponse = await httpClient.post('/reservations', {
                evenement_id:     eventData.id,
                nb_tickets:       quantity,
                methode_paiement: 'paypal',
              });
              const reservation = resResponse.data?.data || resResponse.data;
              pendingReservationRef.current = reservation;

              const res = await httpClient.post('/payment/paypal/create', {
                reservation_id: reservation.id,
                type: "event"
              });

              if (res.data?.error) {
                await cancelPendingReservation();
                setToast({ type: "error", message: res.data.error || "Erreur lors de la préparation PayPal." });
                throw new Error(res.data.error);
              }

              return res.data.id;
            } catch (err) {
              await cancelPendingReservation();
              const errorMsg = err.response?.data?.error || err.response?.data?.message || "Erreur lors de la préparation PayPal.";
              setToast({ type: "error", message: errorMsg });
              throw err;
            }
          }}
          onApprove={async (data) => {
            setSubmitting(true);
            try {
              const resv = pendingReservationRef.current;
              const captureRes = await httpClient.post('/payment/paypal/capture', {
                order_id: data.orderID,
                reservation_id: resv.id,
                type: "event"
              });

              if (captureRes.data?.error || captureRes.data?.status === 'error') {
                await cancelPendingReservation();
                setToast({ type: "error", message: captureRes.data.message || "Erreur lors de la capture du paiement." });
                return;
              }

              const confirmedResv = pendingReservationRef.current;
              pendingReservationRef.current = null;
              setToast({ type: "success", message: "Paiement PayPal réussi !" });
              onSuccess(confirmedResv);
            } catch (err) {
              await cancelPendingReservation();
              const errorMsg = err.response?.data?.error || err.response?.data?.message || "Erreur lors de la capture du paiement.";
              setToast({ type: "error", message: errorMsg });
            } finally {
              setSubmitting(false);
            }
          }}
          onCancel={async () => {
            await cancelPendingReservation();
            setToast({ type: "error", message: "Paiement annulé." });
          }}
          onError={async (err) => {
            console.error('PayPal onError:', err);
            await cancelPendingReservation();
            setToast({ type: "error", message: "Le paiement a échoué. Veuillez réessayer." });
          }}
        />
      </PayPalScriptProvider>
    </div>
  );
};

// ─── Main page ─────────────────────────────────────────────────────────────────
const EventCheckout = () => {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [eventData,       setEventData]       = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [error,           setError]           = useState(null);
  const [quantity,        setQuantity]        = useState(1);
  const [paymentMethod,   setPaymentMethod]   = useState('stripe'); // 'stripe' | 'paypal'
  const [showModal,       setShowModal]       = useState(false);
  const [reservationData, setReservationData] = useState(null);
  const [downloading,     setDownloading]     = useState(false);
  const [toast,           setToast]           = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);

  // Auto-dismiss toast after 3 s (same as Login)
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await httpClient.get(`/events/${id}`);
        setEventData(response.data?.data || response.data);
      } catch {
        setError("Impossible de charger les détails de l'événement.");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleQuantityChange = (delta) => {
    const maxSeats = parseInt(eventData?.remaining_seats || 10, 10);
    setQuantity(q => Math.min(maxSeats, Math.max(1, q + delta)));
  };

  const handleSuccess = (data) => {
    setProcessingPayment(true);
    setReservationData(data);
    // Simulate a brief loading period to fetch QR and show nice animation
    setTimeout(() => {
      setProcessingPayment(false);
      setShowModal(true);
    }, 1500);
  };

  const handleDownloadTicket = async () => {
    try {
      setDownloading(true);
      const ticketId = reservationData?.id;
      if (!ticketId) return;
      const response = await httpClient.get(`/reservations/${ticketId}/ticket/download`, { responseType: 'blob' });
      const url  = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ticket-${reservationData.reference || ticketId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      setToast({ type: 'success', message: 'Billet téléchargé avec succès !' });
    } catch {
      setToast({ type: 'error', message: 'Erreur lors du téléchargement.' });
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFB] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-10 max-w-6xl mx-auto w-full px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 h-80 bg-white rounded-[32px] border border-gray-100 animate-pulse" />
            <div className="lg:col-span-7 h-80 bg-white rounded-[32px] border border-gray-100 animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <h2 className="text-xl font-bold">{error || 'Événement introuvable'}</h2>
        </div>
      </div>
    );
  }

  const price       = parseFloat(eventData.price || 0);
  const totalAmount = price * quantity;
  const ticketData  = reservationData;

  let qrSrc = null;
  if (ticketData?.qr_code) {
    if (ticketData.qr_code.startsWith('http') || ticketData.qr_code.startsWith('data:')) qrSrc = ticketData.qr_code;
    else if (ticketData.qr_code.startsWith('<svg')) qrSrc = `data:image/svg+xml;utf8,${encodeURIComponent(ticketData.qr_code)}`;
    else qrSrc = `data:image/png;base64,${ticketData.qr_code}`;
  }

  return (
    <div className="h-screen bg-[#FAFAFB] flex flex-col font-sans overflow-hidden">
      <Navbar />
      <Toast toast={toast} />

      <main className="flex-1 overflow-y-auto flex flex-col pt-10">
        <div className="flex-1 max-w-6xl w-full mx-auto px-6 pb-20 card-fade-in">

          {/* Page header */}
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-black text-gray-900 mb-2">Finaliser votre réservation</h1>
            <p className="text-gray-400 font-medium">Choisissez votre mode de paiement et confirmez</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

            {/* ── Left: Event summary ── */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm p-8">
                {eventData?.cover_image && (
                  <img src={resolveStorageUrl(eventData.cover_image)} alt={eventData.title} className="w-full h-48 object-cover rounded-2xl mb-6" />
                )}
                <h2 className="text-xl font-black text-gray-900 mb-1">{eventData.title}</h2>
                <div className="flex items-center text-gray-400 text-sm font-medium mb-8">
                  <MapPin className="w-3.5 h-3.5 mr-1" />
                  <span>{eventData.venue}{eventData.city ? `, ${eventData.city}` : ''}</span>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center text-gray-400 font-medium">
                      <CalendarDays className="w-4 h-4 mr-2 text-blue-500" />
                      Date
                    </div>
                    <span className="text-gray-900 font-bold">
                      {eventData.date
                        ? new Date(eventData.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
                        : '—'}
                      {eventData.time && ` • ${eventData.time}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center text-gray-400 font-medium">
                      <Ticket className="w-4 h-4 mr-2 text-blue-500" />
                      Prix unitaire
                    </div>
                    <span className="text-gray-900 font-bold">{price.toLocaleString('fr-FR')} MAD</span>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-50 flex justify-between items-end mb-6">
                  <div>
                    <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Total</span>
                    <p className="text-gray-400 text-[10px] font-medium mt-0.5">TVA incluse</p>
                  </div>
                  <span className="text-3xl font-black text-[#006AFF]">
                    {totalAmount.toLocaleString('fr-FR')} MAD
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-[#F8FBFF] p-4 rounded-2xl border border-blue-50/50">
                  <ShieldCheck className="w-5 h-5 text-[#006AFF] shrink-0" />
                  <p className="text-[11px] font-bold text-gray-500 leading-tight">
                    Paiement 100% sécurisé — SSL chiffré
                  </p>
                </div>
              </div>
            </div>

            {/* ── Right: Payment / Free confirmation ── */}
            <div className="lg:col-span-7 bg-white rounded-[32px] border border-gray-100 shadow-sm p-8">

              {price === 0 ? (
                /* ── Free event: no payment needed ── */
                <FreeEventForm
                  eventData={eventData}
                  quantity={quantity}
                  setToast={setToast}
                  onSuccess={handleSuccess}
                  onQuantityChange={handleQuantityChange}
                />
              ) : (
                <>
                  <h2 className="text-xl font-black text-gray-900 mb-6">Méthode de paiement</h2>

                  {/* ── Payment method selector ── */}
                  <div className="grid grid-cols-2 gap-3 mb-8">
                    {/* Stripe / Card */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('stripe')}
                      className={`relative flex flex-col items-start gap-3 p-5 rounded-2xl border-2 transition-all duration-200 text-left group ${
                        paymentMethod === 'stripe'
                          ? 'border-[#635bff] bg-[#635bff]/5 shadow-sm'
                          : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50/50'
                      }`}
                    >
                      <div className={`absolute top-4 right-4 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                        paymentMethod === 'stripe' ? 'border-[#635bff]' : 'border-gray-300'
                      }`}>
                        {paymentMethod === 'stripe' && <div className="w-2 h-2 bg-[#635bff] rounded-full" />}
                      </div>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        paymentMethod === 'stripe' ? 'bg-[#635bff]/10' : 'bg-gray-100'
                      }`}>
                        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                          <rect x="1" y="4" width="22" height="16" rx="3" stroke={paymentMethod === 'stripe' ? '#635bff' : '#9CA3AF'} strokeWidth="2" />
                          <path d="M1 10h22" stroke={paymentMethod === 'stripe' ? '#635bff' : '#9CA3AF'} strokeWidth="2" />
                        </svg>
                      </div>
                      <div>
                        <p className={`text-sm font-black leading-tight ${paymentMethod === 'stripe' ? 'text-[#635bff]' : 'text-gray-900'}`}>
                          Carte bancaire
                        </p>
                        <p className="text-[10px] text-gray-400 font-medium mt-0.5">Visa, Mastercard, AMEX</p>
                      </div>
                    </button>

                    {/* PayPal */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('paypal')}
                      className={`relative flex flex-col items-start gap-3 p-5 rounded-2xl border-2 transition-all duration-200 text-left group ${
                        paymentMethod === 'paypal'
                          ? 'border-[#003087] bg-[#003087]/5 shadow-sm'
                          : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50/50'
                      }`}
                    >
                      <div className={`absolute top-4 right-4 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                        paymentMethod === 'paypal' ? 'border-[#003087]' : 'border-gray-300'
                      }`}>
                        {paymentMethod === 'paypal' && <div className="w-2 h-2 bg-[#003087] rounded-full" />}
                      </div>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        paymentMethod === 'paypal' ? 'bg-[#003087]/10' : 'bg-gray-100'
                      }`}>
                        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                          <path d="M19.5 8.5c0 4.5-3 6.5-7 6.5H11L9.5 20H6L8.5 5H15c2.5 0 4.5 1.5 4.5 3.5z" stroke={paymentMethod === 'paypal' ? '#003087' : '#9CA3AF'} strokeWidth="1.5" />
                        </svg>
                      </div>
                      <div>
                        <p className={`text-sm font-black leading-tight ${paymentMethod === 'paypal' ? 'text-[#003087]' : 'text-gray-900'}`}>
                          PayPal
                        </p>
                        <p className="text-[10px] text-gray-400 font-medium mt-0.5">Payer via votre compte</p>
                      </div>
                    </button>
                  </div>

                  {/* ── Animated form panels ── */}
                  <div className="min-h-[280px]">
                    {paymentMethod === 'stripe' ? (
                      <div style={{ animation: 'fadeIn 0.25s ease' }}>
                        <Elements stripe={stripePromise}>
                          <StripeForm
                            eventData={eventData}
                            quantity={quantity}
                            setToast={setToast}
                            onSuccess={handleSuccess}
                            onQuantityChange={handleQuantityChange}
                          />
                        </Elements>
                      </div>
                    ) : (
                      <div style={{ animation: 'fadeIn 0.25s ease' }}>
                        <PayPalForm
                          eventData={eventData}
                          quantity={quantity}
                          totalAmount={totalAmount}
                          setToast={setToast}
                          onSuccess={handleSuccess}
                          onQuantityChange={handleQuantityChange}
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              <p className="text-center text-[10px] text-gray-400 mt-6 leading-relaxed font-medium">
                En procédant, vous acceptez nos{' '}
                <span className="text-gray-700 font-bold cursor-pointer hover:underline">Conditions</span>
                {' '}et notre{' '}
                <span className="text-gray-700 font-bold cursor-pointer hover:underline">Politique de confidentialité</span>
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
      {showModal && reservationData && (
        <div className="fixed inset-0 z-50 bg-[#1a1a1a]/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
          <div className="text-center mb-6 text-white drop-shadow-md">
            <h2 className="text-3xl font-extrabold mb-2 flex items-center justify-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              Booking confirmed!
            </h2>
            <p className="text-white/80 text-sm font-medium">Your tickets are ready.</p>
          </div>

          <div
            className="w-full max-w-[750px] bg-white rounded-2xl drop-shadow-2xl flex flex-row relative overflow-hidden"
            style={{
              WebkitMaskImage: 'radial-gradient(circle at 0px 10px, transparent 4px, black 5px), radial-gradient(circle at 100% 10px, transparent 4px, black 5px)',
              WebkitMaskSize: '51% 20px', WebkitMaskPosition: 'left top, right top', WebkitMaskRepeat: 'repeat-y',
              maskImage: 'radial-gradient(circle at 0px 10px, transparent 4px, black 5px), radial-gradient(circle at 100% 10px, transparent 4px, black 5px)',
              maskSize: '51% 20px', maskPosition: 'left top, right top', maskRepeat: 'repeat-y',
            }}
          >
            <div className="w-[70%] flex flex-col justify-between min-h-[200px]">
              <div className="p-6">
                <div className="text-[#006AFF] text-[10px] font-black uppercase tracking-widest mb-1">EVENTIFY</div>
                <h3 className="text-2xl font-black text-gray-900 leading-tight mb-4">{eventData?.title}</h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  {[
                    { label: 'ATTENDEE', value: JSON.parse(localStorage.getItem('user') || '{}')?.name || 'Attendee' },
                    { label: 'DATE', value: eventData?.date ? new Date(eventData.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD' },
                    { label: 'TICKETS', value: `${ticketData?.nb_tickets || quantity} Passes` },
                    { label: 'TOTAL', value: `${ticketData?.montant_total || totalAmount} MAD` },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">{label}</div>
                      <div className="font-bold text-gray-900 text-sm truncate">{value}</div>
                    </div>
                  ))}
                  <div className="col-span-2">
                    <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">REFERENCE</div>
                    <div className="font-bold text-gray-900 text-sm font-mono uppercase">{ticketData?.reference || 'RES-XXXX'}</div>
                  </div>
                </div>
              </div>
              <div className="bg-[#006AFF] text-white py-2 px-6 text-[10px] font-bold uppercase tracking-widest">
                Entrée Standard • Accès complet à l'événement
              </div>
            </div>

            <div className="relative w-0 border-l-[2px] border-dashed border-gray-200 z-20">
              <div className="absolute -top-3 -left-[13px] w-6 h-6 bg-[#252525] rounded-full" />
              <div className="absolute -bottom-3 -left-[13px] w-6 h-6 bg-[#252525] rounded-full" />
            </div>

            <div className="w-[30%] flex flex-col items-center justify-center p-4 text-center bg-white min-h-[200px]">
              {qrSrc
                ? <img src={qrSrc} alt="QR Code" className="w-24 h-24 mix-blend-multiply mb-2" />
                : <div className="w-24 h-24 bg-gray-50 border border-dashed border-gray-200 mb-2 flex items-center justify-center"><span className="text-gray-400 text-[10px]">QR</span></div>
              }
              <div className="text-gray-500 font-mono text-[10px] font-bold uppercase tracking-widest">
                #{ticketData?.reference || 'RES-XXXX'}
              </div>
            </div>
          </div>

          <div className="w-full max-w-[750px] flex gap-4 mt-8">
            <button onClick={handleDownloadTicket} disabled={downloading}
              className="flex-1 bg-[#006AFF] hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl transition-colors shadow-lg shadow-blue-600/10 disabled:opacity-70 flex items-center justify-center gap-2">
              {downloading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : 'Télécharger le billet (PDF)'}
            </button>
            <button onClick={() => navigate('/')}
              className="px-10 bg-white/10 hover:bg-white/20 text-white font-bold py-3.5 rounded-xl transition-colors backdrop-blur-sm">
              Fermer
            </button>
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

export default EventCheckout;
