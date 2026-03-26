import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  Ticket,
  Wallet,
  Landmark,
  CreditCard,
  ArrowRight,
  Lock,
  Minus,
  Plus,
  CalendarDays,
  MapPin,
  CheckCircle2,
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

const EventCheckout = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("paypal"); // default paypal
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [reservationData, setReservationData] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const baseUrl =
          import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
        const response = await axios.get(`${baseUrl}/events/${id}`);
        const data = response.data?.data || response.data;
        setEventData(data);
      } catch (err) {
        console.error("Erreur", err);
        setToast({ type: "error", message: err.response.data.message });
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
      const baseUrl =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

      const tokenKeys = ["eventefy_token", "token", "authToken", "accessToken"];
      let token = "";
      for (const key of tokenKeys) {
        const val = localStorage.getItem(key);
        if (val && val !== "undefined" && val !== "null") {
          token = val;
          break;
        }
      }

      const response = await axios.post(
        `${baseUrl}/reservations`,
        {
          evenement_id: id,
          nb_tickets: quantity,
          methode_paiement: paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setReservationData(response.data);
      setShowModal(true);
      setToast({ type: "success", message: response.data.message });
    } catch (err) {
      console.error(err);
      setToast({ type: "error", message: err.response.data.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadTicket = async () => {
    try {
      setDownloading(true);
      const baseUrl =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

      const tokenKeys = ["eventefy_token", "token", "authToken", "accessToken"];
      let token = "";
      for (const key of tokenKeys) {
        const val = localStorage.getItem(key);
        if (val && val !== "undefined" && val !== "null") {
          token = val;
          break;
        }
      }

      const ticketData = reservationData?.data || reservationData;
      if (!ticketData?.id) return;

      const response = await axios.get(
        `${baseUrl}/reservations/${ticketData.id}/ticket/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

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
    } catch (err) {
      console.error(err);
      setToast({
        type: "error",
        message: "Erreur lors du téléchargement du billet.",
      });
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0057FF]"></div>
        </div>
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans">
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

  // Robustly handle various backend QR format returns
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
    <div className="h-screen bg-[#FAFAFA] flex flex-col font-sans overflow-hidden">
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

      <main className="flex-1 overflow-y-auto w-full flex flex-col">
        <div className="flex-1 max-w-[1100px] mx-auto w-full px-4 md:px-8 pt-12 md:pt-16 pb-24">
          <div className="mb-10 md:mb-14">
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#111111] tracking-tight mb-3">
              Réservez vos billets
            </h1>
            <p className="text-gray-500 text-base md:text-[17px] max-w-xl">
              Finalisez votre commande en sélectionnant le nombre de places et
              votre mode de paiement sécurisé.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
            {/* Card Gauche : Billets */}
            <div className="bg-white rounded-[24px] p-8 lg:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-gray-100 flex flex-col min-h-[420px]">
              {/* Titre carte */}
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-[#0057FF] rounded-[14px] flex items-center justify-center text-white shrink-0">
                  <Ticket className="w-6 h-6" />
                </div>
                <h2 className="text-[20px] font-bold text-[#111111]">
                  Billets
                </h2>
              </div>

              {/* Résumé de l'événement */}
              <div className="mb-8 border-b border-gray-100 pb-8">
                {eventData?.cover_image && (
                  <img
                    src={eventData.cover_image}
                    alt={eventData?.title}
                    className="w-full h-32 object-cover rounded-xl mb-5"
                  />
                )}
                <h3 className="font-extrabold text-[#111111] text-[18px] mb-4 leading-tight">
                  {eventData?.title}
                </h3>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-gray-500 text-[14px]">
                    <CalendarDays
                      strokeWidth={2}
                      className="w-4 h-4 text-[#0057FF]"
                    />
                    <span>
                      {eventData?.date
                        ? new Date(eventData.date).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : ""}
                      {eventData?.time && ` • ${eventData.time}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-gray-500 text-[14px]">
                    <MapPin
                      strokeWidth={2}
                      className="w-4 h-4 text-[#0057FF]"
                    />
                    <span>
                      {eventData?.venue}{" "}
                      {eventData?.city ? `- ${eventData.city}` : ""}
                    </span>
                  </div>
                </div>
              </div>

              {/* Détails type billet */}
              <div className="mb-8 mt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div>
                    <h4 className="font-bold text-[#111111] text-[16px] mb-1">
                      Entrée Standard
                    </h4>
                    <p className="text-[14px] text-gray-500">
                      Accès complet à l'événement
                    </p>
                  </div>

                  {/* Stepper */}
                  <div className="flex items-center bg-[#F7F7F7] rounded-[14px] p-1.5 shrink-0">
                    <button
                      onClick={handleDecrement}
                      disabled={quantity <= 1}
                      className="w-10 h-10 flex items-center justify-center text-[#0057FF] hover:bg-white rounded-xl transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      <Minus strokeWidth={2.5} className="w-5 h-5" />
                    </button>
                    <span className="w-12 text-center font-bold text-[#111111] text-[17px]">
                      {quantity}
                    </span>
                    <button
                      onClick={handleIncrement}
                      disabled={
                        quantity >= (parseInt(eventData?.remaining_seats) || 10)
                      }
                      className="w-10 h-10 flex items-center justify-center text-[#0057FF] hover:bg-white rounded-xl transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      <Plus strokeWidth={2.5} className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Total partiel - pousse vers le bas */}
              <div className="flex items-center justify-between mt-auto pt-8">
                <span className="text-gray-500 font-medium text-[15px]">
                  Total partiel
                </span>
                <span className="text-[24px] font-extrabold text-[#111111] tracking-tight">
                  {totalAmount.toLocaleString("fr-FR", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  MAD
                </span>
              </div>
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
                <div className="text-[#0057FF] text-[10px] font-black uppercase tracking-widest mb-1">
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

              {/* Bottom blue bar */}
              <div className="bg-[#0057FF] text-white py-2 px-6 text-[10px] font-bold uppercase tracking-widest w-full mt-auto relative z-10">
                Entrée Standard • Accès complet à l'événement
              </div>
            </div>

            {/* Vertical Separator with Notches */}
            <div className="relative w-0 border-l-[2px] border-dashed border-gray-200 z-20">
              {/* Notches mimicking the dark overlay background to create cutouts */}
              <div className="absolute -top-3 -left-[13px] w-6 h-6 bg-[#252525] rounded-full"></div>
              <div className="absolute -bottom-3 -left-[13px] w-6 h-6 bg-[#252525] rounded-full"></div>
            </div>

            {/* Right Column - Stub (30%) */}
            <div className="w-[30%] flex flex-col items-center justify-center p-4 text-center bg-white min-h-[200px]">
              {qrSrc ? (
                <img
                  src={qrSrc}
                  alt="QR Code"
                  className="w-24 h-24 mix-blend-multiply mb-2"
                />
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
              className="flex-1 bg-[#0057FF] hover:bg-[#004BE6] text-white font-bold py-3.5 px-6 rounded-xl transition-colors shadow-lg shadow-[#0057FF]/30 tracking-wide disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
