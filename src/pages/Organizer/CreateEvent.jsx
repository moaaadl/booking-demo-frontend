import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Image as ImageIcon, UploadCloud, X, Loader2, MapPin, Calendar, Tag, Info } from 'lucide-react';
import api, { resolveStorageUrl } from '@/lib/api';

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

// Standard mock categories matching the Database Seeder
const CATEGORIES = [
  { id: 1, nom: "Musique" },
  { id: 2, nom: "Technologie" },
  { id: 3, nom: "Sport" },
  { id: 4, nom: "Arts & Culture" },
  { id: 5, nom: "Formation" },
  { id: 6, nom: "Théâtre" }
];

const formatDateTimeForInput = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const tzOffset = date.getTimezoneOffset() * 60000; // offset in milliseconds
  return new Date(date - tzOffset).toISOString().slice(0, 16);
};

const CreateEvent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const editEvent = location.state?.event || location.state?.editEvent;

  const [formData, setFormData] = useState({
    title: editEvent?.name || editEvent?.title || '',
    description: editEvent?.description || '',
    cover_image: editEvent?.cover_image || editEvent?.image || '',
    date_start: editEvent?.date_debut ? formatDateTimeForInput(editEvent.date_debut) : '',
    date_end: editEvent?.date_fin ? formatDateTimeForInput(editEvent.date_fin) : '',
    location: editEvent?.lieu || '',
    city: editEvent?.ville || '',
    address: editEvent?.adresse || '',
    category_id: editEvent?.categorie_id || 1,
    capacity: editEvent?.capacite || '',
    price: editEvent?.prix || ''
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      await uploadImage(file);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      await uploadImage(file);
    }
  };

  const uploadImage = async (file) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setToast({ type: "error", message: "Seuls les formats JPG, PNG et WEBP sont acceptés." });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setToast({ type: "error", message: "L'image ne doit pas dépasser 10 Mo." });
      return;
    }

    setUploading(true);
    setToast(null);

    const data = new FormData();
    data.append('image', file);

    try {
      const response = await api.post('/organizer/events/upload-image', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setFormData(prev => ({ ...prev, cover_image: response.data.path }));
      setToast({ type: "success", message: "Image téléchargée avec succès." });
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Erreur lors de l'upload de l'image." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    // Validate dates sequentially
    if (new Date(formData.date_end) < new Date(formData.date_start)) {
      setToast({ type: "error", message: "La date de fin ne peut pas précéder la date de début." });
      setSaving(false);
      return;
    }

    try {
      if (editEvent) {
        // Assume update route is roughly the same if we support it later
        await api.put(`/organizer/events/${editEvent.id}`, formData);
      } else {
        await api.post('/organizer/events', formData);
      }
      setToast({ type: "success", message: "Événement enregistré et publié avec succès." });
      setTimeout(() => navigate('/organisateur/events'), 1500);
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Erreur lors de la création de l'événement." });
      setSaving(false);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, cover_image: '' }));
  };

  return (
    <div className="p-8 lg:p-10 min-h-full flex flex-col font-sans bg-[#FAFAFA] relative">
      <div className="max-w-4xl mx-auto w-full">
        
        {toast && (
          <div
            className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
            style={{ animation: "slideInFromRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)" }}
          >
            <style>{`@keyframes slideInFromRight { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: translateX(0); } }`}</style>
            {toast.type === "error" ? <XIcon /> : <CheckIcon />}
            {toast.message}
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {editEvent ? `Modifier l'événement` : "Créer un Événement"}
          </h1>
          <p className="text-sm text-gray-400 mt-1">Configurez facilement tous les détails de votre événement en une seule passe.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Informations Générales */}
          <div className="bg-white rounded-[24px] shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Info className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-gray-900 tracking-tight">1. Informations Générales</h2>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Titre de l'événement <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  className="w-full h-12 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-400 placeholder:font-medium"
                  placeholder="Ex: Atelier Design Thinking 2024"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Description <span className="text-red-500">*</span></label>
                <textarea
                  required
                  className="w-full h-32 bg-slate-50 border-none rounded-xl p-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none placeholder:text-gray-400 placeholder:font-medium"
                  placeholder="Décrivez votre événement en quelques lignes..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                ></textarea>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Image de couverture <span className="text-red-500">*</span></label>
                
                {!formData.cover_image ? (
                  <div 
                    className={`w-full h-48 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50/50 hover:bg-slate-50 hover:border-[#0088FF]/50 transition-colors cursor-pointer group ${uploading ? 'opacity-70 pointer-events-none' : ''}`}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current.click()}
                  >
                    <input 
                      type="file" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      accept="image/png, image/jpeg, image/webp" 
                    />
                    {uploading ? (
                      <>
                        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
                        <p className="text-sm font-bold text-slate-700">Téléchargement en cours...</p>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                          <UploadCloud className="w-5 h-5 text-[#0088FF]" />
                        </div>
                        <p className="text-sm font-bold text-slate-700">Cliquez ou glissez une image ici</p>
                        <p className="text-xs text-gray-400 font-medium mt-1">PNG, JPG ou WEBP (Max: 10 Mo)</p>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="relative w-full h-48 rounded-2xl overflow-hidden border border-gray-200 group bg-gray-100">
                    <img src={resolveStorageUrl(formData.cover_image)} alt="Couverture" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <button 
                        type="button" 
                        onClick={removeImage}
                        className="px-4 py-2 bg-red-500 text-white text-xs font-bold rounded-lg hover:bg-red-600 transition-colors shadow-lg"
                      >
                        Supprimer l'image
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Date & Lieu */}
          <div className="bg-white rounded-[24px] shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <Calendar className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-gray-900 tracking-tight">2. Date & Emplacement</h2>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Date & Heure de début <span className="text-red-500">*</span></label>
                  <input
                    type="datetime-local"
                    required
                    className="w-full h-12 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-emerald-100 transition-all placeholder:text-gray-400"
                    value={formData.date_start}
                    onChange={(e) => setFormData({...formData, date_start: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Date & Heure de fin <span className="text-red-500">*</span></label>
                  <input
                    type="datetime-local"
                    required
                    className="w-full h-12 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-emerald-100 transition-all placeholder:text-gray-400"
                    value={formData.date_end}
                    onChange={(e) => setFormData({...formData, date_end: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Nom du Lieu exact <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      className="w-full h-12 bg-slate-50 border-none rounded-xl pl-10 pr-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-emerald-100 transition-all placeholder:text-gray-400"
                      placeholder="Ex: Palais des Congrès..."
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Ville <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    className="w-full h-12 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-emerald-100 transition-all placeholder:text-gray-400"
                    placeholder="Ex: Marrakech"
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Adresse complète (Optionnel)</label>
                <input
                  type="text"
                  className="w-full h-12 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-emerald-100 transition-all placeholder:text-gray-400"
                  placeholder="Ex: 123 Rue de la Liberté, Quartier Hassan"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Catégorie, Capacité & Prix */}
          <div className="bg-white rounded-[24px] shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                <Tag className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-gray-900 tracking-tight">3. Catégorie & Inscriptions</h2>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Catégorie de l'événement <span className="text-red-500">*</span></label>
                <select
                  required
                  className="w-full h-12 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-amber-100 transition-all cursor-pointer appearance-none"
                  value={formData.category_id}
                  onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                >
                  <option value="" disabled>Sélectionnez une catégorie...</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nom}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Capacité maximale <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    required
                    min="1"
                    className="w-full h-12 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-amber-100 transition-all placeholder:text-gray-400"
                    placeholder="Ex: 500"
                    value={formData.capacity}
                    onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Prix (MAD) — 0 si gratuit <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    className="w-full h-12 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-amber-100 transition-all placeholder:text-gray-400"
                    placeholder="Ex: 150.00"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 pb-8">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 bg-white border border-gray-200 text-sm font-bold text-slate-700 hover:bg-gray-50 rounded-xl transition-all shadow-sm"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-2.5 bg-[#0088FF] hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95 disabled:opacity-70 disabled:pointer-events-none flex items-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckIcon />}
              {editEvent ? "Enregistrer les modifications" : "Publier l'événement"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
