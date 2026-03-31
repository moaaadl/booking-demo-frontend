import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import httpClient from '@/api/httpClient';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Ticket, Wallet, CreditCard, ArrowRight, ShieldCheck, Info, Minus, Plus, CalendarDays, MapPin, CheckCircle2, Lock } from 'lucide-react';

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

const EventCheckout = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [reservationData, setReservationData] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState(null);
  const [formError, setFormError] = useState(null);

  // Card form states
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiration, setExpiration] = useState('');
  const [cvc, setCvc] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await httpClient.get(`/events/${id}`);
        const data = response.data?.data || response.data;
        setEventData(data);
      } catch {
        setError("Impossible de charger les détails de l'événement.");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleIncrement = () => {
    const maxSeats = eventData?.remaining_seats
      ? parseInt(eventData.remaining_seats, 10)
      : 10;
    if (quantity < maxSeats) {
      setQuantity((q) => q + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setFormError(null);
      const response = await httpClient.post('/reservations', {
        evenement_id: id,
        nb_tickets: quantity,
        methode_paiement: paymentMethod,
      });
      setReservationData(response.data);
      setShowModal(true);
      setToast({ type: "success", message: "Réservation réussie !" });
    } catch {
      const msg = "Erreur lors de la réservation.";
      setFormError(msg);
      setToast({ type: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadTicket = async () => {
    try {
      setDownloading(true);
      const ticketData = reservationData?.data || reservationData;
      if (!ticketData?.id) return;

      const response = await httpClient.get(`/reservations/${ticketData.id}/ticket/download`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `ticket-${ticketData.reference || ticketData.id}.pdf`,
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      setToast({ type: "success", message: "Billet téléchargé avec succès !" });
    } catch {
      setToast({ type: "error", message: "Erreur lors du téléchargement du billet." });
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="min-h-screen bg-white flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4">
          <h2 className="text-xl font-bold">
            {error || "Événement introuvable"}
          </h2>
        </div>
      </div>
    );
  }

  const price = parseFloat(eventData.price || 0);
  const totalAmount = price * quantity;
  const ticketData = reservationData?.data || reservationData;

  let qrSrc = null;
  if (ticketData?.qr_code) {
    if (
      ticketData.qr_code.startsWith("http") ||
      ticketData.qr_code.startsWith("data:")
    ) {
      qrSrc = ticketData.qr_code;
    } else if (ticketData.qr_code.startsWith("<svg")) {
      qrSrc = `data:image/svg+xml;utf8,${encodeURIComponent(ticketData.qr_code)}`;
    } else {
      qrSrc = `data:image/png;base64,${ticketData.qr_code}`;
    }
  }

  return (
    <div className="h-screen bg-[#FAFAFB] flex flex-col font-sans overflow-hidden">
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
        <div className="flex-1 max-w-6xl w-full mx-auto px-6 pb-20">

          {/* Page Header */}
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-black text-gray-900 mb-2">
              Finaliser votre réservation
            </h1>
            <p className="text-gray-400 font-medium">
              Veuillez vérifier les détails et procéder au paiement sécurisé.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

            {/* Left Column - Résumé */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm p-8">
                {eventData?.cover_image && (
                  <img src={eventData.cover_image} alt={eventData?.title} className="w-full h-48 object-cover rounded-2xl mb-6" />
                )}

                <div className="mb-8">
                  <h2 className="text-xl font-black text-gray-900 mb-1">{eventData?.title}</h2>
                  <div className="flex items-center text-gray-400 text-sm font-medium">
                    <MapPin className="w-3.5 h-3.5 mr-1" />
                    <span>{eventData?.venue}{eventData?.city ? `, ${eventData.city}` : ''}</span>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center text-gray-400 font-medium">
                      <CalendarDays className="w-4 h-4 mr-2 text-blue-500" />
                      Date
                    </div>
                    <span className="text-gray-900 font-bold">
                      {eventData?.date ? new Date(eventData.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                      {eventData?.time && ` • ${eventData.time}`}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center text-gray-400 font-medium">
                      <Ticket className="w-4 h-4 mr-2 text-blue-500" />
                      Billets
                    </div>
                    <div className="flex items-center bg-slate-50 rounded-xl p-1 shrink-0">
                      <button
                        onClick={handleDecrement}
                        disabled={quantity <= 1}
                        className="w-8 h-8 flex items-center justify-center text-[#006AFF] hover:bg-white rounded-lg transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
                      >
                        <Minus strokeWidth={2.5} className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-bold text-gray-900 text-[15px]">{quantity}</span>
                      <button
                        onClick={handleIncrement}
                        disabled={quantity >= (parseInt(eventData?.remaining_seats) || 10)}
                        className="w-8 h-8 flex items-center justify-center text-[#006AFF] hover:bg-white rounded-lg transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
                      >
                        <Plus strokeWidth={2.5} className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-50 flex justify-between items-end mb-6">
                  <div>
                    <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Total</span>
                    <p className="text-gray-400 text-[10px] font-medium mt-0.5">TVA incluse</p>
                  </div>
                  <span className="text-3xl font-black text-[#006AFF]">
                    {totalAmount.toLocaleString('fr-FR', { minimumFractionDigits: 0 })} MAD
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-[#F8FBFF] p-4 rounded-2xl border border-blue-50/50">
                  <ShieldCheck className="w-5 h-5 text-[#006AFF] shrink-0" />
                  <p className="text-[11px] font-bold text-gray-500 leading-tight tracking-tight">
                    Paiement 100% sécurisé et protection de vos données personnelles
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Paiement */}
            <div className="lg:col-span-7 bg-white rounded-[32px] border border-gray-100 shadow-sm p-8">
              <h2 className="text-xl font-black text-gray-900 mb-8">Méthode de paiement</h2>

              <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="flex flex-col gap-6">
                {/* Payment Method Selector */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${
                      paymentMethod === 'card'
                        ? 'border-blue-600 bg-blue-50/30'
                        : 'border-gray-50 bg-white hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className={`w-5 h-5 ${paymentMethod === 'card' ? 'text-blue-600' : 'text-gray-400'}`} />
                      <div className="text-left">
                        <p className={`text-sm font-black ${paymentMethod === 'card' ? 'text-blue-900' : 'text-gray-900'}`}>
                          Carte de crédit
                        </p>
                        <p className="text-[10px] text-gray-400 font-medium">Visa, Mastercard, AMEX</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'card' ? 'border-blue-600' : 'border-gray-200'}`}>
                      {paymentMethod === 'card' && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('paypal')}
                    className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${
                      paymentMethod === 'paypal'
                        ? 'border-blue-600 bg-blue-50/30'
                        : 'border-gray-50 bg-white hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Wallet className={`w-5 h-5 ${paymentMethod === 'paypal' ? 'text-blue-600' : 'text-gray-400'}`} />
                      <div className="text-left">
                        <p className={`text-sm font-black ${paymentMethod === 'paypal' ? 'text-blue-900' : 'text-gray-900'}`}>
                          PayPal
                        </p>
                        <p className="text-[10px] text-gray-400 font-medium">Payer via votre compte</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'paypal' ? 'border-blue-600' : 'border-gray-200'}`}>
                      {paymentMethod === 'paypal' && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                    </div>
                  </button>
                </div>

                {/* Card Fields */}
                {paymentMethod === 'card' && (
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
                        onChange={(e) => setCardName(e.target.value.toUpperCase())}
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
                            let v = e.target.value.replace(/\s/g, '').replace(/[^0-9]/g, '');
                            if (v.length > 16) v = v.substring(0, 16);
                            let parts = v.match(/.{1,4}/g) || [];
                            setCardNumber(parts.join(' '));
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
                            let v = e.target.value.replace(/[^0-9]/g, '');
                            if (v.length > 4) v = v.substring(0, 4);
                            if (v.length >= 2) v = v.substring(0, 2) + ' / ' + v.substring(2);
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
                          onChange={(e) => setCvc(e.target.value.replace(/[^0-9]/g, ''))}
                          className="w-full h-14 px-5 bg-[#F9FAFB] border border-gray-100 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-center font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* PayPal Fields */}
                {paymentMethod === 'paypal' && (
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
                        className="w-full h-14 px-5 bg-[#F9FAFB] border border-gray-100 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                      />
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
                    <Info className="w-4 h-4 text-red-500 mt-0.5" />
                    <p className="text-xs font-bold text-red-600">{formError}</p>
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
                    En cliquant sur "Procéder au paiement", vous acceptez nos{' '}
                    <br />
                    <span className="text-gray-900 font-bold cursor-pointer hover:underline decoration-gray-200 decoration-1">
                      Conditions
                    </span>{' '}
                    et{' '}
                    <span className="text-gray-900 font-bold cursor-pointer hover:underline decoration-gray-200 decoration-1">
                      Politique de confidentialité
                    </span>
                  </p>
                </div>
              </form>
            </div>

            {/* Card Droite : Paiement */}
            <div className="bg-white rounded-[24px] p-8 lg:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 flex flex-col min-h-[420px]">
              {/* Titre carte */}
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-[#EEF2F6] rounded-[14px] flex items-center justify-center text-[#4B5563] shrink-0">
                  <Wallet className="w-6 h-6" />
                </div>
                <h2 className="text-[20px] font-bold text-[#111111]">
                  Paiement
                </h2>
              </div>

              <div className="space-y-4 mb-10">
                {/* Radio PayPal */}
                <div
                  className={`rounded-[16px] border-[1.5px] transition-all overflow-hidden ${
                    paymentMethod === "paypal"
                      ? "border-[#0057FF] bg-[#F4F8FF]"
                      : "border-gray-100 hover:border-gray-200 bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("paypal")}
                    className="w-full flex items-center justify-between p-5"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
                        alt="PayPal"
                        className="h-[22px] object-contain"
                      />
                      <div className="text-left ml-2">
                        <h3 className="font-bold text-[#111111] text-[15px] leading-tight mb-1">
                          PayPal
                        </h3>
                        <p className="text-[13px] text-gray-500 leading-tight">
                          Rapide et sécurisé
                        </p>
                      </div>
                    </div>
                    {/* Custom radio button */}
                    <div
                      className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 ${
                        paymentMethod === "paypal"
                          ? "border-[#0057FF]"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "paypal" && (
                        <div className="w-[10px] h-[10px] bg-[#0057FF] rounded-full" />
                      )}
                    </div>
                  </button>

                  {/* Formulaire PayPal */}
                  {paymentMethod === "paypal" && (
                    <div className="px-5 pb-5 animate-in slide-in-from-top-2 duration-300">
                      <label className="block text-[13px] font-bold text-[#111111] mb-2">
                        Adresse email PayPal
                      </label>
                      <input
                        type="email"
                        placeholder="votre@paypal.com"
                        className="w-full h-[46px] bg-white border border-gray-200 rounded-xl px-4 text-[15px] text-[#111111] placeholder:text-gray-400 focus:outline-none focus:border-[#0057FF] focus:ring-1 focus:ring-[#0057FF] transition-all shadow-sm"
                      />
                    </div>
                  )}
                </div>

                {/* Radio Stripe */}
                <div
                  className={`rounded-[16px] border-[1.5px] transition-all overflow-hidden ${
                    paymentMethod === "stripe"
                      ? "border-[#0057FF] bg-[#F4F8FF]"
                      : "border-gray-100 hover:border-gray-200 bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("stripe")}
                    className="w-full flex items-center justify-between p-5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-gray-500">
                        <CreditCard strokeWidth={2} className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-[#111111] text-[15px] leading-tight">
                            Carte de crédit
                          </h3>
                          <div className="flex items-center gap-1.5 ml-1">
                            <img
                              src="https://www.logo.wine/a/logo/Visa_Inc./Visa_Inc.-Logo.wine.svg"
                              alt="Visa"
                              className="h-5 object-contain"
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="Mastercard"
                              className="h-5 object-contain"
                            />
                          </div>
                        </div>
                        <p className="text-[13px] text-gray-500 leading-tight">
                          Paiement sécurisé via Stripe
                        </p>
                      </div>
                    </div>
                    {/* Custom radio button */}
                    <div
                      className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 ${
                        paymentMethod === "stripe"
                          ? "border-[#0057FF]"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "stripe" && (
                        <div className="w-[10px] h-[10px] bg-[#0057FF] rounded-full" />
                      )}
                    </div>
                  </button>

                  {/* Formulaire Stripe */}
                  {paymentMethod === "stripe" && (
                    <div className="px-5 pb-5 animate-in slide-in-from-top-2 duration-300 space-y-4">
                      <div>
                        <label className="block text-[13px] font-bold text-[#111111] mb-2">
                          Numéro de carte
                        </label>
                        <input
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          maxLength="19"
                          className="w-full h-[46px] bg-white border border-gray-200 rounded-xl px-4 text-[15px] tracking-widest text-[#111111] placeholder:text-gray-300 focus:outline-none focus:border-[#0057FF] focus:ring-1 focus:ring-[#0057FF] transition-all shadow-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[13px] font-bold text-[#111111] mb-2">
                            Date d'expiration
                          </label>
                          <input
                            type="text"
                            placeholder="MM/AA"
                            maxLength="5"
                            className="w-full h-[46px] bg-white border border-gray-200 rounded-xl px-4 text-[15px] text-[#111111] placeholder:text-gray-400 focus:outline-none focus:border-[#0057FF] focus:ring-1 focus:ring-[#0057FF] transition-all shadow-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[13px] font-bold text-[#111111] mb-2">
                            CVV
                          </label>
                          <input
                            type="text"
                            placeholder="123"
                            maxLength="3"
                            className="w-full h-[46px] bg-white border border-gray-200 rounded-xl px-4 text-[15px] text-[#111111] placeholder:text-gray-400 focus:outline-none focus:border-[#0057FF] focus:ring-1 focus:ring-[#0057FF] transition-all shadow-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[13px] font-bold text-[#111111] mb-2">
                          Nom sur la carte
                        </label>
                        <input
                          type="text"
                          placeholder="Moaad LEBOUY"
                          className="w-full h-[46px] bg-white border border-gray-200 rounded-xl px-4 text-[15px] text-[#111111] placeholder:text-gray-400 focus:outline-none focus:border-[#0057FF] focus:ring-1 focus:ring-[#0057FF] transition-all shadow-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-auto">
                {/* Bouton Procéder */}
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full bg-[#0057FF] hover:bg-[#004BE6] text-white font-bold py-[18px] px-6 rounded-[16px] transition-all shadow-[0_8px_20px_-6px_rgba(0,87,255,0.4)] hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 flex items-center justify-center group"
                >
                  {submitting ? (
                    <span className="inline-block w-[22px] h-[22px] border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    <>
                      Procéder au paiement
                      <ArrowRight
                        strokeWidth={2.5}
                        className="w-[18px] h-[18px] ml-2 group-hover:translate-x-1 transition-transform"
                      />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 mt-5 text-gray-400">
                  <Lock strokeWidth={2.5} className="w-[13px] h-[13px]" />
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#6B7280]">
                    Paiement 100% sécurisé
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </main>

      {/* Modal Confirmation */}
      {showModal && reservationData && (
        <div className="fixed inset-0 z-50 bg-[#1a1a1a]/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
          <div className="text-center mb-6 text-white drop-shadow-md">
            <h2 className="text-3xl font-extrabold mb-2 flex items-center justify-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              Booking confirmed!
            </h2>
            <p className="text-white/80 text-sm font-medium">
              Your tickets are ready. We've sent a confirmation to your email.
            </p>
          </div>

          {/* Horizontal Ticket Card */}
          <div
            className="w-full max-w-[750px] bg-white rounded-2xl drop-shadow-2xl flex flex-row relative overflow-hidden"
            style={{
              WebkitMaskImage:
                "radial-gradient(circle at 0px 10px, transparent 4px, black 5px), radial-gradient(circle at 100% 10px, transparent 4px, black 5px)",
              WebkitMaskSize: "51% 20px",
              WebkitMaskPosition: "left top, right top",
              WebkitMaskRepeat: "repeat-y",
              maskImage:
                "radial-gradient(circle at 0px 10px, transparent 4px, black 5px), radial-gradient(circle at 100% 10px, transparent 4px, black 5px)",
              maskSize: "51% 20px",
              maskPosition: "left top, right top",
              maskRepeat: "repeat-y",
            }}
          >
            {/* Left Column - Main Body (70%) */}
            <div className="w-[70%] flex flex-col justify-between min-h-[200px]">
              <div className="p-6 pb-5">
                <div className="text-[#006AFF] text-[10px] font-black uppercase tracking-widest mb-1">
                  EVENTIFY
                </div>
                <h3 className="text-2xl lg:text-3xl font-black text-gray-900 leading-tight mb-4">
                  {ticketData?.evenement?.titre ||
                    ticketData?.event?.title ||
                    eventData?.title ||
                    "Event Title"}
                </h3>

                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  <div>
                    <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">
                      ATTENDEE
                    </div>
                    <div className="font-bold text-gray-900 text-sm truncate">
                      {ticketData?.user?.name ||
                        JSON.parse(localStorage.getItem("user") || "{}")
                          ?.name ||
                        "Attendee"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">
                      DATE
                    </div>
                    <div className="font-bold text-gray-900 text-sm truncate">
                      {eventData?.date
                        ? new Date(eventData.date).toLocaleDateString("en-US", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "TBD"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">
                      TICKETS
                    </div>
                    <div className="font-bold text-gray-900 text-sm">
                      {ticketData?.nb_tickets || quantity} Passes
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">
                      TOTAL
                    </div>
                    <div className="font-bold text-gray-900 text-sm">
                      {ticketData?.montant_total || totalAmount} MAD
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">
                      REFERENCE
                    </div>
                    <div className="font-bold text-gray-900 text-sm font-mono uppercase">
                      {ticketData?.reference || "RES-XXXX"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#006AFF] text-white py-2 px-6 text-[10px] font-bold uppercase tracking-widest w-full mt-auto relative z-10">
                Entrée Standard • Accès complet à l'événement
              </div>
            </div>

            {/* Vertical Separator */}
            <div className="relative w-0 border-l-[2px] border-dashed border-gray-200 z-20">
              <div className="absolute -top-3 -left-[13px] w-6 h-6 bg-[#252525] rounded-full"></div>
              <div className="absolute -bottom-3 -left-[13px] w-6 h-6 bg-[#252525] rounded-full"></div>
            </div>

            {/* Right Column - Stub (30%) */}
            <div className="w-[30%] flex flex-col items-center justify-center p-4 text-center bg-white min-h-[200px]">
              {qrSrc ? (
                <img src={qrSrc} alt="QR Code" className="w-24 h-24 mix-blend-multiply mb-2" />
              ) : (
                <div className="w-24 h-24 bg-gray-50 flex items-center justify-center border border-dashed border-gray-200 mb-2">
                  <span className="text-gray-400 text-[10px]">No QR</span>
                </div>
              )}
              <div className="text-gray-500 font-mono text-[10px] mb-1 font-bold uppercase tracking-widest">
                #{ticketData?.reference || "RES-XXXX"}
              </div>
              <div className="text-[8px] text-gray-400 font-black uppercase tracking-widest mt-0.5">
                SCAN AT
                <br />
                ENTRANCE
              </div>
            </div>
          </div>

          <div className="w-full max-w-[750px] flex gap-4 mt-8">
            <button
              onClick={handleDownloadTicket}
              disabled={downloading}
              className="flex-1 bg-[#006AFF] hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl transition-colors shadow-lg shadow-blue-600/10 tracking-wide disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {downloading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Downloading...
                </>
              ) : (
                "Download Ticket (PDF)"
              )}
            </button>
            <button
              onClick={() => navigate("/")}
              className="px-10 bg-white/10 hover:bg-white/20 text-white font-bold py-3.5 rounded-xl transition-colors backdrop-blur-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventCheckout;