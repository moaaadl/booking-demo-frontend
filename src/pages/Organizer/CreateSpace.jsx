import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Image as ImageIcon, UploadCloud, X, Loader2, MapPin, Building2, Users, Plus, Trash2 } from 'lucide-react';
import api from '@/lib/api';

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

// Common amenity icons and labels
const COMMON_AMENITIES = [
  { icon: 'wifi', label: 'WiFi' },
  { icon: 'parking', label: 'Parking' },
  { icon: 'ac', label: 'Climatisation' },
  { icon: 'projector', label: 'Projecteur' },
  { icon: 'sound', label: 'Système audio' },
  { icon: 'kitchen', label: 'Cuisine' },
  { icon: 'whiteboard', label: 'Tableau blanc' },
  { icon: 'tables', label: 'Tables et chaises' },
  { icon: 'security', label: 'Sécurité' },
  { icon: 'accessibility', label: 'Accessible PMR' },
];

const CreateSpace = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const editSpace = location.state?.space;
  const isEdit = !!editSpace;

  // Parse photos if editing
  const parsePhotos = (photos) => {
    if (!photos) return [];
    try {
      return typeof photos === 'string' ? JSON.parse(photos) : photos;
    } catch {
      return [];
    }
  };

  const [formData, setFormData] = useState({
    title: editSpace?.title || '',
    description: editSpace?.description || '',
    type: editSpace?.type || '',
    city: editSpace?.city || '',
    adresse: editSpace?.adresse || '',
    price_per_day: editSpace?.price_per_day || '',
    capacite: editSpace?.capacite || '',
    superficie: editSpace?.superficie || '',
  });

  const [photos, setPhotos] = useState(parsePhotos(editSpace?.photos));
  const [amenities, setAmenities] = useState([]);
  const [newAmenity, setNewAmenity] = useState({ icon: 'wifi', label: '', value: '' });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingAmenities, setLoadingAmenities] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Load existing amenities if editing
  useEffect(() => {
    if (isEdit && editSpace?.id) {
      fetchAmenities();
    }
  }, [isEdit, editSpace?.id]);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    for (const file of files) {
      await uploadPhoto(file);
    }
  };

  const fetchAmenities = async () => {
    setLoadingAmenities(true);
    try {
      const response = await api.get(`/organizer/spaces/${editSpace.id}/amenities`);
      setAmenities(response.data.data || []);
    } catch (err) {
      console.error('Failed to load amenities', err);
    } finally {
      setLoadingAmenities(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      await uploadPhoto(file);
    }
  };

  const uploadPhoto = async (file) => {
    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
      setToast({ type: "error", message: "Seuls les formats JPG, PNG et WEBP sont acceptés." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setToast({ type: "error", message: "L'image ne doit pas dépasser 5 Mo." });
      return;
    }

    setUploading(true);
    const data = new FormData();
    data.append('photo', file);

    try {
      const response = await api.post('/organizer/spaces/upload-photo', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setPhotos(prev => [...prev, response.data.url]);
      setToast({ type: "success", message: "Photo ajoutée avec succès." });
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Erreur lors de l'upload de la photo." });
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddAmenity = async () => {
    if (!newAmenity.label.trim()) {
      setToast({ type: "error", message: "Veuillez entrer un nom d'équipement." });
      return;
    }

    if (isEdit && editSpace?.id) {
      // Add to backend
      try {
        const response = await api.post(`/organizer/spaces/${editSpace.id}/amenities`, newAmenity);
        setAmenities(prev => [...prev, response.data.data]);
        setNewAmenity({ icon: 'wifi', label: '', value: '' });
        setToast({ type: "success", message: "Équipement ajouté." });
      } catch (err) {
        setToast({ type: "error", message: "Erreur lors de l'ajout de l'équipement." });
      }
    } else {
      // Add to local state (will be saved with space creation)
      setAmenities(prev => [...prev, { ...newAmenity, id: Date.now() }]);
      setNewAmenity({ icon: 'wifi', label: '', value: '' });
    }
  };

  const removeAmenity = async (amenity) => {
    if (isEdit && editSpace?.id && amenity.id) {
      // Remove from backend
      try {
        await api.delete(`/organizer/spaces/${editSpace.id}/amenities/${amenity.id}`);
        setAmenities(prev => prev.filter(a => a.id !== amenity.id));
        setToast({ type: "success", message: "Équipement supprimé." });
      } catch (err) {
        setToast({ type: "error", message: "Erreur lors de la suppression." });
      }
    } else {
      // Remove from local state
      setAmenities(prev => prev.filter(a => a.id !== amenity.id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    // Validation
    if (!formData.title || !formData.type || !formData.city || !formData.adresse || !formData.price_per_day || !formData.capacite) {
      setToast({ type: "error", message: "Veuillez remplir tous les champs obligatoires." });
      setSaving(false);
      return;
    }

    const payload = {
      ...formData,
      photos: photos
    };

    try {
      if (isEdit) {
        await api.put(`/organizer/spaces/${editSpace.id}`, payload);
        setToast({ type: "success", message: "Espace mis à jour avec succès." });
      } else {
        const response = await api.post('/organizer/spaces', payload);
        
        // If creating new space, add amenities after creation
        if (amenities.length > 0 && response.data.data?.id) {
          for (const amenity of amenities) {
            try {
              await api.post(`/organizer/spaces/${response.data.data.id}/amenities`, {
                icon: amenity.icon,
                label: amenity.label,
                value: amenity.value
              });
            } catch (err) {
              console.error('Failed to add amenity', err);
            }
          }
        }
        
        setToast({ type: "success", message: "Espace créé avec succès." });
      }
      setTimeout(() => navigate('/organisateur/spaces'), 1500);
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Erreur lors de l'enregistrement de l'espace." });
      setSaving(false);
    }
  };

  return (
    <div className="p-8 lg:p-10 min-h-full flex flex-col font-sans bg-[#FAFAFA] relative">
      <div className="max-w-4xl mx-auto w-full">
        
        {toast && (
          <div
            className={`fixed right-7 top-7 px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999] ${
              toast.type === "error"
                ? "bg-red-50 text-red-700 border border-red-100"
                : "bg-emerald-50 text-emerald-700 border border-emerald-100"
            }`}
            style={{
              animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {toast.type === "error" ? <XIcon /> : <CheckIcon />}
            {toast.message}
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isEdit ? 'Modifier l\'espace' : 'Créer un nouvel espace'}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {isEdit ? 'Mettez à jour les informations de votre espace' : 'Ajoutez un nouvel espace de location'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photos Upload Section */}
          <div className="bg-white rounded-[24px] shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-[#0088FF] rounded-lg">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[15px] font-black text-slate-800 tracking-tight">Photos de l'espace</h2>
                <p className="text-[12px] font-medium text-gray-400 mt-0.5">Ajoutez jusqu'à 5 photos de haute qualité</p>
              </div>
            </div>
            
            <div className="p-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
                {photos.map((photo, index) => (
                  <div key={index} className="relative group aspect-square">
                    <img
                      src={photo}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-full object-cover rounded-2xl border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute top-2 right-2 w-8 h-8 bg-white/90 backdrop-blur-sm hover:bg-red-500 text-red-500 hover:text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="relative">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  disabled={uploading}
                  className={`w-full h-48 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50/50 hover:bg-slate-50 hover:border-[#0088FF]/50 transition-colors cursor-pointer group ${uploading ? 'opacity-70 pointer-events-none' : ''}`}
                >
                  {uploading ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center">
                        <Loader2 className="w-5 h-5 text-[#0088FF] animate-spin" />
                      </div>
                      <span className="text-[13px] font-bold text-[#0088FF]">Téléchargement en cours...</span>
                    </div>
                  ) : (
                    <>
                      <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                        <UploadCloud className="w-5 h-5 text-[#0088FF]" />
                      </div>
                      <span className="text-[13px] font-bold text-slate-700">Cliquez ou glissez vos photos ici</span>
                      <span className="text-[11px] font-medium text-gray-400 mt-1">JPG, PNG ou WEBP (Max. 5 Mo)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="bg-white rounded-[24px] shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[15px] font-black text-slate-800 tracking-tight">Informations générales</h2>
                <p className="text-[12px] font-medium text-gray-400 mt-0.5">Détails de base sur votre espace</p>
              </div>
            </div>
            
            <div className="p-8 space-y-6">
              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                  Titre de l'espace <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Ex: Salle de conférence moderne avec vue panoramique"
                  className="w-full px-5 py-3.5 bg-slate-50 border border-gray-100 text-sm font-medium text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all placeholder:text-gray-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Décrivez ce qui rend votre espace unique..."
                  className="w-full px-5 py-3.5 bg-slate-50 border border-gray-100 text-sm font-medium text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all placeholder:text-gray-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                    Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3.5 bg-slate-50 border border-gray-100 text-sm font-medium text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all"
                  >
                    <option value="">Sélectionnez un type</option>
                    <option value="salle de conférence">Salle de conférence</option>
                    <option value="bureau">Bureau</option>
                    <option value="studio">Studio</option>
                    <option value="espace de coworking">Espace de coworking</option>
                    <option value="salle de réunion">Salle de réunion</option>
                    <option value="espace événementiel">Espace événementiel</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                    Ville <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    placeholder="Ex: Casablanca"
                    className="w-full px-5 py-3.5 bg-slate-50 border border-gray-100 text-sm font-medium text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                  Adresse complète <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                    required
                    placeholder="Ex: 123 Blvd Anfa, Casablanca"
                    className="w-full pl-12 pr-5 py-3.5 bg-slate-50 border border-gray-100 text-sm font-medium text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                    Capacité <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="capacite"
                    value={formData.capacite}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="Ex: 50"
                    className="w-full px-5 py-3.5 bg-slate-50 border border-gray-100 text-sm font-bold text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all placeholder:text-gray-400"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                    Superficie (m²)
                  </label>
                  <input
                    type="number"
                    name="superficie"
                    value={formData.superficie}
                    onChange={handleChange}
                    min="0"
                    placeholder="Ex: 100"
                    className="w-full px-5 py-3.5 bg-slate-50 border border-gray-100 text-sm font-bold text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all placeholder:text-gray-400"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                    Prix / jour (MAD) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="price_per_day"
                    value={formData.price_per_day}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="Ex: 500"
                    className="w-full px-5 py-3.5 bg-slate-50 border border-gray-100 text-sm font-bold text-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all placeholder:text-gray-400 text-emerald-600"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Amenities Section */}
          <div className="bg-white rounded-[24px] shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[15px] font-black text-slate-800 tracking-tight">Équipements & Services</h2>
                <p className="text-[12px] font-medium text-gray-400 mt-0.5">Ce qui est inclus dans l'espace</p>
              </div>
            </div>

            <div className="p-8">
              {/* Existing Amenities */}
              <div className="flex flex-wrap gap-2.5 mb-6">
                {amenities.map((amenity) => (
                  <div
                    key={amenity.id}
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 text-blue-700 rounded-xl text-[13px] font-bold border border-blue-100"
                  >
                    <span>{amenity.label}</span>
                    {amenity.value && <span className="text-blue-500 font-medium">({amenity.value})</span>}
                    <button
                      type="button"
                      onClick={() => removeAmenity(amenity)}
                      className="ml-1 w-5 h-5 bg-white/50 hover:bg-white text-red-500 hover:text-red-600 rounded-full flex items-center justify-center transition-colors shadow-sm"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {amenities.length === 0 && (
                  <div className="text-sm font-medium text-gray-400 italic">Aucun équipement ajouté</div>
                )}
              </div>

              {/* Add New Amenity */}
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={newAmenity.icon}
                  onChange={(e) => setNewAmenity(prev => ({ ...prev, icon: e.target.value }))}
                  className="px-5 py-3.5 bg-slate-50 border border-gray-100 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all"
                >
                  {COMMON_AMENITIES.map(amenity => (
                    <option key={amenity.icon} value={amenity.icon}>{amenity.label}</option>
                  ))}
                </select>

                <input
                  type="text"
                  value={newAmenity.label}
                  onChange={(e) => setNewAmenity(prev => ({ ...prev, label: e.target.value }))}
                  placeholder="Nom de l'équipement (ex: WiFi Fibre)"
                  className="flex-1 px-5 py-3.5 bg-slate-50 border border-gray-100 rounded-xl text-sm font-medium text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all"
                />

                <input
                  type="text"
                  value={newAmenity.value}
                  onChange={(e) => setNewAmenity(prev => ({ ...prev, value: e.target.value }))}
                  placeholder="Valeur (optionnel)"
                  className="sm:w-40 px-5 py-3.5 bg-slate-50 border border-gray-100 rounded-xl text-sm font-medium text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0088FF]/20 focus:border-[#0088FF] focus:bg-white transition-all"
                />

                <button
                  type="button"
                  onClick={handleAddAmenity}
                  className="px-6 py-3.5 bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-slate-900/10 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 mt-10">
            <button
              type="button"
              onClick={() => navigate('/organisateur/spaces')}
              className="px-6 py-3.5 bg-white border border-gray-200 text-sm font-bold text-slate-700 hover:bg-gray-50 rounded-xl transition-all shadow-sm"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-8 py-3.5 bg-[#0088FF] hover:bg-[#0077EE] text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-[#0088FF]/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                isEdit ? 'Mettre à jour l\'espace' : 'Publier l\'espace'
              )}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default CreateSpace;
