import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import api from "@/lib/api";

const TicketSelection = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticketTypes, setTicketTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // On initialise avec 1 billet et la méthode PayPal par défaut (comme sur le mockup)
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("paypal");
  const [ticketPrice, setTicketPrice] = useState(45.00);

  useEffect(() => {
    const fetchTicketTypes = async () => {
      try {
        // GET /api/events/{id}/ticket-types comme demandé dans le ticket Jira
        const response = await api.get(`/events/${id || 'test-id'}/ticket-types`);
        const data = response.data?.data || response.data;
        if (data && data.length > 0) {
          setTicketTypes(data);
          // On prend le prix du premier billet par défaut s'il existe
          if (data[0]?.price) {
             setTicketPrice(Number(data[0].price));
          }
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des billets:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTicketTypes();
  }, [id]);

  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const total = quantity * ticketPrice;

  // Formatage du prix en Euro
  const formatPrice = (price) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(price);
  };

  const IconTicket = () => (
    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
    </svg>
  );

  const IconWallet = () => (
    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  );

  const IconBank = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
    </svg>
  );

  const IconCreditCard = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18M5 6h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z" />
    </svg>
  );

  const IconLock = () => (
    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12">
        <div className="mb-10">
          <h1 className="text-[2.2rem] font-bold text-slate-900 tracking-tight mb-2">
            Réservez vos billets
          </h1>
          <p className="text-gray-500 text-[15px]">
            Finalisez votre commande en sélectionnant le nombre de places et votre mode de paiement sécurisé.
          </p>
        </div>

        {/* Form Container (Row with 2 Columns) */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
          
          {/* LEFT COLUMN: Billets */}
          <div className="w-full lg:w-3/5">
            <div className="bg-white border border-gray-100 rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] p-8">
              
              {/* Card Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[#0088FF] rounded-xl flex items-center justify-center flex-shrink-0">
                  <IconTicket />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Billets</h2>
              </div>
              
              <hr className="border-gray-100" />

              {/* Ticket Type Row */}
              <div className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-[15.5px]">Entrée Standard</h3>
                  <p className="text-gray-500 text-sm mt-0.5">Accès complet à l'événement</p>
                </div>

                {/* Stepper */}
                <div className="flex items-center">
                  <div className="bg-slate-50 border border-slate-100 rounded-xl flex items-center p-1 px-1.5 shadow-sm">
                    <button
                      onClick={handleDecrement}
                      className="w-8 h-8 flex items-center justify-center text-[#0088FF] hover:bg-white rounded-lg transition-colors text-lg"
                      disabled={quantity <= 1}
                    >
                      <span className={quantity <= 1 ? "text-gray-300" : ""}>−</span>
                    </button>
                    <span className="w-10 text-center font-bold text-slate-800 text-sm">
                      {quantity}
                    </span>
                    <button
                      onClick={handleIncrement}
                      className="w-8 h-8 flex items-center justify-center text-[#0088FF] hover:bg-white rounded-lg transition-colors text-lg"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              
              <hr className="border-gray-100" />

              {/* Total Row */}
              <div className="pt-6 flex items-center justify-between">
                <span className="text-gray-500 font-medium">Total partiel</span>
                <span className="text-2xl font-black text-slate-900">{formatPrice(total)}</span>
              </div>

            </div>
          </div>

          {/* RIGHT COLUMN: Paiement */}
          <div className="w-full lg:w-2/5 flex flex-col gap-5">
            <div className="bg-white border border-gray-100 rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] p-8">
              
              {/* Card Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <IconWallet />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Paiement</h2>
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                {/* PayPal Radio */}
                <label 
                  className={`flex flex-row items-center justify-between p-4 cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                    paymentMethod === "paypal"
                      ? "border-[#0088FF] bg-[#F1F8FF]"
                      : "border-slate-100 hover:border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={paymentMethod === "paypal" ? "text-[#0088FF]" : "text-gray-500"}>
                      <IconBank />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-[14.5px]">PayPal</div>
                      <div className="text-xs text-gray-500">Rapide et sécurisé</div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment_method"
                    value="paypal"
                    checked={paymentMethod === "paypal"}
                    onChange={() => setPaymentMethod("paypal")}
                    className="w-4 h-4 text-[#0088FF] border-gray-300 focus:ring-[#0088FF] focus:ring-2"
                  />
                </label>

                {/* Stripe Radio */}
                <label 
                  className={`flex flex-row items-center justify-between p-4 cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                    paymentMethod === "stripe"
                      ? "border-[#0088FF] bg-[#F1F8FF]"
                      : "border-slate-100 hover:border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={paymentMethod === "stripe" ? "text-[#0088FF]" : "text-gray-500"}>
                      <IconCreditCard />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-[14.5px]">Stripe</div>
                      <div className="text-xs text-gray-500">Carte de crédit</div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment_method"
                    value="stripe"
                    checked={paymentMethod === "stripe"}
                    onChange={() => setPaymentMethod("stripe")}
                    className="w-4 h-4 text-[#0088FF] border-gray-300 focus:ring-[#0088FF] focus:ring-2"
                  />
                </label>
              </div>

            </div>

            {/* Action Area Below the Right Box */}
            <div className="mt-2">
              <button className="w-full py-3.5 bg-[#0055BB] hover:bg-[#004499] active:bg-[#003377] text-white rounded-xl font-bold shadow-lg shadow-blue-900/10 transition-colors flex items-center justify-center gap-2">
                Procéder au paiement
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-bold text-gray-400 tracking-wide uppercase">
                <IconLock />
                Paiement 100% sécurisé
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default TicketSelection;
