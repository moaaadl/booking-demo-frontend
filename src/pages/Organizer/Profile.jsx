import React, { useState, useEffect } from "react";
import { BadgeCheck, User as UserIcon, Lock, LogOut, Trash2, Mail, Phone, Globe, Shield, CalendarDays, Users, TrendingUp, AlertTriangle, X } from "lucide-react";
import api, { setAuthToken } from "@/lib/api";
import { deleteMyAccount } from "@/services/profileService";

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

const OrganizerProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [toast, setToast] = useState(null);

  const [profileData, setProfileData] = useState({
    user: { id: null, name: "", email: "", phone: "", avatar: "" },
    organizer: {
      company: "",
      bio: "",
      verified: false,
      website: "",
      notification_preferences: {
        new_reservations: true,
        cancellations: true,
        weekly_report: false,
        product_updates: false,
      },
    },
    stats: { events: 0, participants: 0, revenue: 0 },
  });

  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteForm, setDeleteForm] = useState({ email: "", password: "" });
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchProfile = async () => {
    try {
      const response = await api.get("/organizer/profile");
      const { user, organizer, stats } = response.data.data;
      setProfileData({
        user,
        organizer: {
          ...organizer,
          notification_preferences: organizer.notification_preferences || {
            new_reservations: true,
            cancellations: true,
            weekly_report: false,
            product_updates: false,
          },
        },
        stats,
      });
    } catch {
      setToast({ type: "error", message: "Impossible de charger le profil." });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (section, field, value) => {
    setProfileData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const saveProfile = async () => {
    setSaving(true);
    setToast(null);
    try {
      const payload = {
        name: profileData.user.name,
        email: profileData.user.email,
        phone: profileData.user.phone,
        bio: profileData.organizer.bio,
        website: profileData.organizer.website,
        notification_preferences: profileData.organizer.notification_preferences,
      };

      await api.put("/organizer/profile", payload);
      setToast({ type: "success", message: "Profil mis à jour avec succès." });
      
      // Update local storage user just in case
      let lsUser = JSON.parse(localStorage.getItem('user') || '{}');
      if (lsUser.id) {
          lsUser = { ...lsUser, name: payload.name, email: payload.email };
          localStorage.setItem('user', JSON.stringify(lsUser));
          window.dispatchEvent(new Event("authChanged"));
      }

    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Erreur lors de la mise à jour du profil.",
      });
    } finally {
      setSaving(false);
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    setToast(null);

    try {
      await api.put("/organizer/password", passwordData);
      setToast({
        type: "success",
        message: "Mot de passe modifié avec succès.",
      });
      setPasswordData({
        current_password: "",
        password: "",
        password_confirmation: "",
      });
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Erreur lors de la mise à jour du mot de passe.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "EO";
    const parts = name.trim().split(" ");
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name.substring(0, 2).toUpperCase();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-MA').format(amount || 0);
  };

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch {
      // Ignore
    } finally {
      // Clear all possible tokens and user data
      setAuthToken(""); 
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('eventefy_token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('accessToken');
      
      window.dispatchEvent(new Event("authChanged"));
      window.location.href = '/login';
    }
  };

  const handleDeleteAccount = async () => {
    if (!deleteForm.email || !deleteForm.password) {
      setDeleteError("Veuillez remplir tous les champs.");
      return;
    }
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteMyAccount({ email: deleteForm.email, password: deleteForm.password });
      setAuthToken("");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("eventefy_token");
      localStorage.removeItem("authToken");
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Email ou mot de passe incorrect.");
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center h-full">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#FAFAFA] relative overflow-hidden">
      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
          style={{
            animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {toast.type === "error" ? <XIcon /> : <CheckIcon />}
          {toast.message}
        </div>
      )}

      <div className="flex-1 overflow-y-auto pb-28">
        {/* Top Banner */}
        <div className="bg-[#006AFF] h-48 w-full relative">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>

        <div className="max-w-5xl mx-auto px-8 -mt-20 relative z-10">
          {/* Header Card */}
          <div className="bg-white rounded-[24px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 mb-8 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center md:items-center gap-6">
              <div className="w-28 h-28 bg-white p-2 rounded-full shadow-lg shrink-0">
                <div className="w-full h-full bg-blue-50 text-blue-600 flex items-center justify-center rounded-full text-4xl font-extrabold border border-blue-100">
                  {getInitials(profileData.user.name)}
                </div>
              </div>
              <div className="text-center md:text-left space-y-1">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                  {profileData.user.name || "Organisateur d'événements"}
                </h1>
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <span className="text-sm font-semibold text-gray-500">
                    {profileData.organizer.company || "Événements Pro"}
                  </span>
                  {profileData.organizer.verified && (
                    <span className="flex items-center gap-1 bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                      <BadgeCheck className="w-3 h-3" />
                      Compte Professionnel Vérifié
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4 sm:gap-8 bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <div className="flex flex-col items-center">
                <div className="text-xl font-black text-gray-900">{profileData.stats.events}</div>
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1 flex items-center gap-1">
                  <CalendarDays className="w-3 h-3 text-blue-500" />
                  Événements
                </div>
              </div>
              <div className="w-px bg-gray-200"></div>
              <div className="flex flex-col items-center">
                <div className="text-xl font-black text-gray-900">{formatCurrency(profileData.stats.participants)}</div>
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1 flex items-center gap-1">
                  <Users className="w-3 h-3 text-indigo-500" />
                  Participants
                </div>
              </div>
              <div className="w-px bg-gray-200"></div>
              <div className="flex flex-col items-center">
                <div className="text-xl font-black text-blue-600">{formatCurrency(profileData.stats.revenue)} MAD</div>
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  Revenus
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column (Main Info) */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Informations Personnelles */}
              <div className="bg-white rounded-[24px] border border-gray-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100 flex items-center gap-3">
                  <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">Informations Personnelles</h2>
                </div>
                <div className="p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Nom complet</label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          className="w-full h-12 bg-slate-50 border-none rounded-2xl pl-11 pr-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                          value={profileData.user.name}
                          onChange={(e) => handleInputChange("user", "name", e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">E-mail</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          className="w-full h-12 bg-slate-50 border-none rounded-2xl pl-11 pr-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                          value={profileData.user.email}
                          onChange={(e) => handleInputChange("user", "email", e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Téléphone</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          className="w-full h-12 bg-slate-50 border-none rounded-2xl pl-11 pr-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                          value={profileData.user.phone || ""}
                          onChange={(e) => handleInputChange("user", "phone", e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Site Web</label>
                      <div className="relative">
                        <Globe className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="url"
                          className="w-full h-12 bg-slate-50 border-none rounded-2xl pl-11 pr-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                          placeholder="https://..."
                          value={profileData.organizer.website || ""}
                          onChange={(e) => handleInputChange("organizer", "website", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Biographie</label>
                    <textarea
                      className="w-full h-32 bg-slate-50 border-none rounded-2xl p-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                      placeholder="Décrivez votre expérience d'organisation..."
                      value={profileData.organizer.bio || ""}
                      onChange={(e) => handleInputChange("organizer", "bio", e.target.value)}
                    ></textarea>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column (Security & Account) */}
            <div className="space-y-8">
              
              {/* Sécurité */}
              <div className="bg-white rounded-[24px] border border-gray-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
                  <div className="bg-green-50 p-2 rounded-xl text-green-600">
                    <Lock className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-black text-gray-900 tracking-tight">Sécurité</h2>
                </div>

                <form onSubmit={updatePassword} className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Mot de passe actuel</label>
                    <input
                      type="password"
                      required
                      className="w-full h-11 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                      value={passwordData.current_password}
                      onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Nouveau mot de passe</label>
                    <input
                      type="password"
                      required
                      className="w-full h-11 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                      value={passwordData.password}
                      onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Confirmer</label>
                    <input
                      type="password"
                      required
                      className="w-full h-11 bg-slate-50 border-none rounded-xl px-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                      value={passwordData.password_confirmation}
                      onChange={(e) => setPasswordData({ ...passwordData, password_confirmation: e.target.value })}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="w-full h-11 bg-gray-900 hover:bg-gray-800 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-70 mt-2"
                  >
                    {savingPassword ? "Mise à jour..." : "Modifier le mot de passe"}
                  </button>
                </form>
              </div>

              {/* Compte */}
              <div className="bg-white rounded-[24px] border border-gray-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
                  <div className="bg-slate-50 p-2 rounded-xl text-slate-600">
                    <Shield className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-black text-gray-900 tracking-tight">Compte</h2>
                </div>
                <div className="p-6 space-y-3">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors group"
                  >
                    Se déconnecter
                    <LogOut className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                  </button>
                  <button
                    onClick={() => { setShowDeleteModal(true); setDeleteForm({ email: profileData.user.email, password: "" }); setDeleteError(""); }}
                    className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50 transition-colors group cursor-pointer"
                  >
                    Supprimer mon compte
                    <Trash2 className="w-4 h-4 text-red-300 group-hover:text-red-500" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowDeleteModal(false); }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            style={{ animation: "slideInUp 0.3s cubic-bezier(0.16,1,0.3,1)" }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
                <button onClick={() => setShowDeleteModal(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-1">Supprimer mon compte</h3>
              <p className="text-sm text-gray-500 mb-6">Cette action est irréversible. Confirmez avec votre email et mot de passe.</p>

              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Adresse e-mail</label>
                  <input
                    type="email"
                    value={deleteForm.email}
                    onChange={(e) => setDeleteForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="votre@email.com"
                    className="w-full h-11 bg-slate-50 border border-gray-200 rounded-xl px-4 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-red-100 focus:border-red-300 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Mot de passe</label>
                  <input
                    type="password"
                    value={deleteForm.password}
                    onChange={(e) => setDeleteForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full h-11 bg-slate-50 border border-gray-200 rounded-xl px-4 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-red-100 focus:border-red-300 transition-all"
                  />
                </div>
              </div>

              {deleteError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl">
                  <p className="text-xs text-red-600 font-semibold">{deleteError}</p>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className="flex-1 h-11 bg-gray-100 hover:bg-gray-200 text-slate-700 text-sm font-bold rounded-xl transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="flex-1 h-11 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isDeleting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : "Supprimer définitivement"}
                </button>
              </div>
            </div>
          </div>
          <style>{`@keyframes slideInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </div>
      )}

      {/* Sticky Save Button */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-gray-100 p-6 flex justify-end px-8 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <button
          onClick={saveProfile}
          disabled={saving}
          className="h-12 px-8 bg-[#006AFF] hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all text-sm flex items-center gap-2 disabled:opacity-70 disabled:pointer-events-none"
        >
          {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
          Enregistrer les modifications
        </button>
      </div>
    </div>
  );
};

export default OrganizerProfile;
