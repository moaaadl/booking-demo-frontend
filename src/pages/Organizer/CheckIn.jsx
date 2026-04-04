import React, { useState, useEffect, useRef } from 'react';
import { ScanLine, Search, CheckCircle2, XCircle, AlertTriangle, ChevronDown, Users, Ticket, RotateCcw } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import api from '@/lib/api';

// ─── Result card ────────────────────────────────────────────────────────────
const ResultCard = ({ result, onConfirm, onReset, confirming }) => {
  if (!result) return null;

  if (result.type === 'error') {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 flex flex-col items-center text-center gap-3">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
          <XCircle className="w-6 h-6 text-red-500" />
        </div>
        <p className="font-bold text-red-700 text-sm">{result.message}</p>
        <button onClick={onReset} className="text-[12px] font-semibold text-red-500 hover:text-red-700 flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" /> Réessayer
        </button>
      </div>
    );
  }

  if (result.type === 'already') {
    return (
      <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6 flex flex-col items-center text-center gap-3">
        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-amber-500" />
        </div>
        <p className="font-bold text-amber-700 text-sm">Déjà enregistré</p>
        <p className="text-xs text-amber-600 font-medium">{result.reference} · {result.buyer}</p>
        <button onClick={onReset} className="text-[12px] font-semibold text-amber-600 hover:text-amber-800 flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" /> Scanner suivant
        </button>
      </div>
    );
  }

  if (result.type === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6 flex flex-col items-center text-center gap-3">
        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
        </div>
        <p className="font-black text-emerald-700 text-base">Accès validé !</p>
        <div className="space-y-1">
          <p className="text-sm font-bold text-emerald-800">{result.buyer}</p>
          <p className="text-xs text-emerald-600 font-medium font-mono">{result.reference}</p>
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <Ticket className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-xs font-bold text-emerald-600">{result.nb_tickets} billet(s)</span>
          </div>
        </div>
        <button onClick={onReset} className="mt-1 text-[12px] font-semibold text-emerald-600 hover:text-emerald-800 flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" /> Scanner suivant
        </button>
      </div>
    );
  }

  // Pending preview — confirm step
  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#0088FF]/10 flex items-center justify-center shrink-0">
          <Users className="w-5 h-5 text-[#0088FF]" />
        </div>
        <div>
          <p className="font-black text-slate-900 text-sm">{result.buyer}</p>
          <p className="text-[11px] font-mono text-gray-500 mt-0.5">{result.reference}</p>
        </div>
        {result.checked_in && (
          <span className="ml-auto text-[10px] font-black px-2 py-1 bg-amber-100 text-amber-700 rounded-full">DÉJÀ ENREGISTRÉ</span>
        )}
      </div>
      <div className="flex items-center justify-between text-xs font-bold text-gray-500 bg-white rounded-xl px-4 py-3 border border-blue-100">
        <span>Billets</span>
        <span className="text-slate-900">{result.nb_tickets}</span>
      </div>
      <div className="flex gap-3">
        <button onClick={onReset} className="flex-1 py-2.5 text-sm font-semibold text-gray-500 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
          Annuler
        </button>
        <button
          onClick={() => onConfirm(result.id)}
          disabled={confirming || result.checked_in}
          className="flex-1 py-2.5 text-sm font-bold text-white bg-[#0088FF] hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {confirming ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <> <CheckCircle2 className="w-4 h-4" /> Valider l'entrée </>
          )}
        </button>
      </div>
    </div>
  );
};

// ─── Main page ───────────────────────────────────────────────────────────────
const CheckIn = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [manualRef, setManualRef] = useState('');
  const [result, setResult] = useState(null);
  const [looking, setLooking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const [scannerError, setScannerError] = useState(null);
  const [stats, setStats] = useState({ checked: 0, total: 0 });

  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);
  const lastScannedRef = useRef('');

  // Load events
  useEffect(() => {
    api.get('/organizer/check-in/events').then((res) => {
      setEvents(res.data || []);
      if (res.data?.length === 1) setSelectedEvent(String(res.data[0].id));
    }).catch(() => {});
  }, []);

  // Load stats when event changes
  useEffect(() => {
    if (!selectedEvent) return;
    api.get(`/organizer/events?status=all&per_page=100`).then(() => {}).catch(() => {});
    // Quick stats: checked-in count vs total reservations for this event
    api.get(`/organizer/check-in/stats?evenement_id=${selectedEvent}`).then((res) => {
      setStats(res.data);
    }).catch(() => setStats({ checked: 0, total: 0 }));
  }, [selectedEvent, result]);

  // QR scanner lifecycle
  useEffect(() => {
    if (!scannerActive) {
      if (html5QrRef.current) {
        html5QrRef.current.stop().catch(() => {}).finally(() => {
          html5QrRef.current = null;
        });
      }
      return;
    }

    setScannerError(null);
    const qr = new Html5Qrcode('qr-reader');
    html5QrRef.current = qr;

    qr.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 240, height: 240 } },
      (decodedText) => {
        if (decodedText === lastScannedRef.current) return;
        lastScannedRef.current = decodedText;
        setScannerActive(false);
        handleLookup(decodedText.trim().toUpperCase());
      },
      () => {} // scan errors are normal, suppress
    ).catch((err) => {
      setScannerError('Impossible d\'accéder à la caméra. Vérifiez les autorisations.');
      setScannerActive(false);
      console.error(err);
    });

    return () => {
      qr.stop().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scannerActive]);

  const handleLookup = async (ref) => {
    const reference = (ref || manualRef).trim().toUpperCase();
    if (!reference || !selectedEvent) return;

    setLooking(true);
    setResult(null);

    try {
      const res = await api.post('/organizer/check-in/lookup', {
        reference,
        evenement_id: selectedEvent,
      });
      setResult({ type: 'preview', ...res.data });
    } catch (err) {
      setResult({
        type: 'error',
        message: err.response?.data?.message || 'Référence introuvable.',
      });
    } finally {
      setLooking(false);
    }
  };

  const handleConfirm = async (reservationId) => {
    setConfirming(true);
    try {
      const res = await api.post('/organizer/check-in', { reservation_id: reservationId });
      if (res.data.already_checked_in) {
        setResult({ type: 'already', reference: res.data.reference, buyer: res.data.buyer });
      } else {
        setStats((s) => ({ ...s, checked: s.checked + 1 }));
        setResult({ type: 'success', ...res.data });
      }
    } catch (err) {
      setResult({ type: 'error', message: err.response?.data?.message || 'Erreur lors de l\'enregistrement.' });
    } finally {
      setConfirming(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setManualRef('');
    lastScannedRef.current = '';
  };

  const toggleScanner = () => {
    if (!selectedEvent) return;
    setResult(null);
    setScannerActive((v) => !v);
  };

  return (
    <div className="p-8 lg:p-10 min-h-full flex flex-col">
      <div className="max-w-lg mx-auto w-full flex-1 flex flex-col">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Check-in</h1>
          <p className="text-sm text-gray-400 mt-1">Scannez ou saisissez une référence pour valider l'entrée.</p>
        </div>

        {/* Event selector */}
        <div className="mb-6">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Événement</label>
          <div className="relative">
            <select
              value={selectedEvent}
              onChange={(e) => { setSelectedEvent(e.target.value); setResult(null); setScannerActive(false); }}
              className="w-full h-12 pl-4 pr-10 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] appearance-none transition-all shadow-sm cursor-pointer"
            >
              <option value="">Sélectionnez un événement...</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>{e.titre} — {e.date}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          {events.length === 0 && (
            <p className="text-xs text-gray-400 mt-2 font-medium">Aucun événement actif trouvé.</p>
          )}
        </div>

        {selectedEvent && (
          <>
            {/* Stats bar */}
            {(stats.checked > 0 || stats.total > 0) && (
              <div className="mb-6 flex items-center gap-4 bg-white rounded-xl border border-gray-100 px-5 py-4 shadow-sm">
                <div className="flex-1">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Enregistrés</p>
                  <p className="text-2xl font-black text-slate-900">{stats.checked}
                    <span className="text-base font-semibold text-gray-400 ml-1">/ {stats.total}</span>
                  </p>
                </div>
                {stats.total > 0 && (
                  <div className="w-16 h-16 relative flex items-center justify-center shrink-0">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#F3F4F6" strokeWidth="3" />
                      <circle
                        cx="18" cy="18" r="15.9" fill="none"
                        stroke="#0088FF" strokeWidth="3"
                        strokeDasharray={`${Math.round((stats.checked / stats.total) * 100)} 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[11px] font-black text-slate-700">
                      {Math.round((stats.checked / stats.total) * 100)}%
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* QR Scanner */}
            <div className="mb-5">
              <button
                onClick={toggleScanner}
                className={`w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
                  scannerActive
                    ? 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <ScanLine className="w-4 h-4" />
                {scannerActive ? 'Arrêter le scanner' : 'Scanner un QR code'}
              </button>

              {scannerError && (
                <p className="text-xs text-red-500 font-semibold mt-2 text-center">{scannerError}</p>
              )}

              {/* Camera viewport */}
              <div
                className={`mt-4 rounded-2xl overflow-hidden border border-gray-100 bg-black transition-all duration-300 ${
                  scannerActive ? 'h-72 opacity-100' : 'h-0 opacity-0 pointer-events-none'
                }`}
              >
                <div id="qr-reader" ref={scannerRef} className="w-full h-full" />
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">ou saisir manuellement</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            {/* Manual input */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleLookup(); }}
              className="flex gap-3 mb-6"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={manualRef}
                  onChange={(e) => setManualRef(e.target.value.toUpperCase())}
                  placeholder="RES-XXXXXXXXXX"
                  className="w-full h-12 pl-9 pr-4 bg-white border border-gray-200 rounded-xl text-sm font-mono font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] transition-all shadow-sm tracking-wider placeholder:font-sans placeholder:tracking-normal placeholder:text-gray-300"
                />
              </div>
              <button
                type="submit"
                disabled={!manualRef.trim() || looking}
                className="h-12 px-5 bg-[#0088FF] hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {looking
                  ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : 'Vérifier'
                }
              </button>
            </form>

            {/* Result */}
            <ResultCard
              result={result}
              onConfirm={handleConfirm}
              onReset={handleReset}
              confirming={confirming}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default CheckIn;
