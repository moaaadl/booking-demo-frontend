import React, { useState, useEffect } from 'react';
import { User as UserIcon, Lock, Shield, Mail, Phone, CheckCircle, XCircle, LogOut } from 'lucide-react';
import api, { setAuthToken } from '@/lib/api';

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const CheckIconStyled = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

const AdminProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [adminUser, setAdminUser] = useState(null);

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
      const response = await api.get('/profile');
      const user = response.data?.data || response.data;
      setAdminUser(user);
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    } catch (error) {
      try {
        const localUser = JSON.parse(localStorage.getItem('user') || 'null');
        if (localUser) {
          setAdminUser(localUser);
          setFormData({
            name: localUser.name || '',
            email: localUser.email || '',
            phone: localUser.phone || '',
          });
        }
      } catch {
        // Ignorer
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    try {
      const response = await api.post('/profile', formData);
      // Supprimer `updatedUser` car non utilisé, on garde juste l'appel.

      const localUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...localUser, ...formData }));
      window.dispatchEvent(new Event("authChanged"));

      setToast({ type: 'success', message: 'Profil mis à jour avec succès !' });
      setAdminUser({ ...adminUser, ...formData });
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.message || 'Erreur lors de la mise à jour du profil.',
      });
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'AD';
    const parts = name.trim().split(' ');
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name.substring(0, 2).toUpperCase();
  };

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch {
      // Ignore
    } finally {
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

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center h-full min-h-[400px]">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#FAFAFA] relative overflow-hidden -m-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
          style={{
            animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {toast.type === "error" ? <XIcon /> : <CheckIconStyled />}
          {toast.message}
        </div>
      )}

      <div className="flex-1 overflow-y-auto pb-28">
        {/* Top Banner (Admin themed color) */}
        <div className="bg-indigo-600 h-48 w-full relative">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>

        <div className="max-w-5xl mx-auto px-8 -mt-20 relative z-10">
          {/* Header Card */}
          <div className="bg-white rounded-[24px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 mb-8 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center md:items-center gap-6">
              <div className="w-28 h-28 bg-white p-2 rounded-full shadow-lg shrink-0">
                <div className="w-full h-full bg-indigo-50 text-indigo-600 flex items-center justify-center rounded-full text-4xl font-extrabold border border-indigo-100">
                  {getInitials(adminUser?.name)}
                </div>
              </div>
              <div className="text-center md:text-left space-y-1">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                  {adminUser?.name || "Administrateur"}
                </h1>
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <span className="text-sm font-semibold text-gray-500">
                    Administration Eventify
                  </span>
                  <span className="flex items-center gap-1 bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                    <Shield className="w-3 h-3" />
                    Admin
                  </span>
                </div>
              </div>
            </div>

            {/* Actions rapides */}
            <div className="flex gap-4 sm:gap-8 bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <div className="flex flex-col items-center justify-center">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  Membre depuis
                </div>
                <div className="text-sm font-black text-gray-900">
                  {adminUser?.created_at
                    ? new Date(adminUser.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
                    : 'N/A'}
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
                  <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">Informations Personnelles</h2>
                </div>
                <div className="p-8 space-y-6">
                  <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Nom complet</label>
                        <div className="relative">
                          <UserIcon className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            className="w-full h-12 bg-slate-50 border-none rounded-2xl pl-11 pr-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                            value={formData.name}
                            onChange={(e) => handleInputChange("name", e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">E-mail</label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            className="w-full h-12 bg-slate-50 border-none rounded-2xl pl-11 pr-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                            value={formData.email}
                            onChange={(e) => handleInputChange("email", e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Téléphone</label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            className="w-full h-12 bg-slate-50 border-none rounded-2xl pl-11 pr-4 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                            value={formData.phone || ""}
                            onChange={(e) => handleInputChange("phone", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-8 mt-6 border-t border-gray-50">
                      <button
                        type="submit"
                        disabled={saving}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white h-12 px-8 rounded-2xl text-[13px] font-bold tracking-wide shadow-[0_4px_14px_rgba(79,70,229,0.3)] hover:shadow-[0_6px_20px_rgba(79,70,229,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {saving ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : null}
                        {saving ? "SAUVEGARDE..." : "ENREGISTRER LES MODIFICATIONS"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-8">
              {/* Danger Zone */}
              <div className="bg-white rounded-[24px] border border-gray-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100 flex items-center gap-3">
                  <div className="bg-red-50 p-2 rounded-xl text-red-600">
                    <Shield className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">Zone Admin</h2>
                </div>
                <div className="p-8">
                  <p className="text-sm font-medium text-gray-500 mb-6 leading-relaxed">
                    Actions liées à votre compte administrateur.
                  </p>
                  
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 h-12 rounded-2xl text-[13px] font-bold tracking-wide transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    DÉCONNEXION SÉCURISÉE
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
