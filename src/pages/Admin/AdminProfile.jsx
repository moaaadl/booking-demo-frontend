import React, { useState, useEffect } from 'react';
import { User as UserIcon, Shield, Mail, Phone, Lock, Download, CheckSquare, Settings, LogOut, CheckCircle, XCircle } from 'lucide-react';
import api from '@/lib/api';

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

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });

  const [adminUser, setAdminUser] = useState(null);
  const [stats, setStats] = useState({ users: 0, events: 0, revenue: 0 });

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/admin/profile');
      const payload = response.data?.data || response.data || {};
      const user = payload.user || payload;
      const backendStats = payload.stats || response.data?.statistics || {};

      setAdminUser(user);
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });

      setStats({
        users: backendStats.users ?? backendStats.utilisateurs ?? 0,
        events: backendStats.events ?? backendStats.evenements ?? 0,
        revenue: backendStats.revenue ?? backendStats.total_revenue ?? 0,
      });
    } catch (error) {
      console.error("Erreur de chargement", error);
      // Fallback local storage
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
        // Ignore
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    try {
      // Setup promises 
      let updates = [];

      // Profile details Update
      updates.push(api.put('/admin/profile', formData));

      // Password update (only if any password field is touched)
      const hasPasswordChange =
        passwordData.current_password ||
        passwordData.new_password ||
        passwordData.new_password_confirmation;

      if (hasPasswordChange) {
        if (!passwordData.current_password || !passwordData.new_password) {
          throw new Error('Renseignez le mot de passe actuel et le nouveau mot de passe.');
        }

        if (passwordData.new_password !== passwordData.new_password_confirmation) {
          throw new Error('Les mots de passe ne correspondent pas.');
        }

        updates.push(api.put('/admin/password', {
          current_password: passwordData.current_password,
          new_password: passwordData.new_password,
          new_password_confirmation: passwordData.new_password_confirmation,
        }));
      }

      await Promise.all(updates);

      // Successfully updated
      const localUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...localUser, ...formData }));
      window.dispatchEvent(new Event("authChanged"));

      setToast({ type: 'success', message: 'Modifications enregistrées avec succès !' });
      setAdminUser({ ...adminUser, ...formData });
      setPasswordData({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      });
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.message || error.message || 'Erreur lors de la mise à jour.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportLogs = async () => {
    try {
      const { data } = await api.get('/admin/logs/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `logs-systeme_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed", error);
      setToast({ type: 'error', message: 'Erreur lors de l\'export des logs.' });
    }
  };

  const getInitials = (name) => {
    if (!name) return 'AE';
    const parts = name.trim().split(' ');
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name.substring(0, 2).toUpperCase();
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('fr-FR', { notation: "compact", maximumFractionDigits: 1 }).format(val) + " MAD";
  };
  
  const formatNumber = (val) => {
    return new Intl.NumberFormat('fr-FR').format(val);
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center h-full min-h-[400px]">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      
      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed right-7 top-24 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[9999]"
          style={{ animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)" }}
        >
          {toast.type === "error" ? <XIcon /> : <CheckIconStyled />}
          {toast.message}
        </div>
      )}

      {/* Header and Profile Stats Card */}
      <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col items-center sm:items-start sm:flex-row gap-6 relative">
          
        {/* Left Avatar */}
        <div className="w-24 h-24 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center text-3xl font-extrabold shadow-sm shrink-0">
          {getInitials(adminUser?.name || 'Admin Eventify')}
        </div>

        {/* Center Info */}
        <div className="flex flex-col items-center sm:items-start justify-center flex-1">
          <div className="flex items-center gap-3">
             <h1 className="text-2xl font-black text-slate-900 tracking-tight">
               {adminUser?.name || 'Admin Eventify'}
             </h1>
             <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
               ADMIN
             </span>
          </div>
          <p className="text-sm font-medium text-gray-500 mt-1">{adminUser?.email || 'admin@eventify.com'}</p>
          
          <div className="flex gap-4 sm:gap-8 mt-5 w-full">
            <div className="flex flex-col border-r border-gray-100 pr-4 sm:pr-8">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Utilisateurs gérés</span>
              <span className="text-xl font-bold text-slate-800">{formatNumber(stats.users)}</span>
            </div>
            <div className="flex flex-col border-r border-gray-100 pr-4 sm:pr-8">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Événements</span>
              <span className="text-xl font-bold text-slate-800">{formatNumber(stats.events)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Rev. plateforme</span>
              <span className="text-xl font-bold text-slate-800">{formatCurrency(stats.revenue)}</span>
            </div>
          </div>
        </div>

        {/* Right Action Button */}
        <div className="sm:absolute sm:top-6 sm:right-6">
           <button 
             onClick={handleExportLogs}
             className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
           >
             <Download className="w-4 h-4" />
             Exporter les logs
           </button>
        </div>
      </div>

      {/* Main Profile Forms */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Section 1: Informations du compte */}
        <div className="bg-white rounded-[24px] border border-gray-100 p-6 sm:p-8 shadow-sm">
           <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                 <UserIcon size={20} strokeWidth={2.5}/>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Informations du compte</h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nom */}
              <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-500">NOM COMPLET</label>
                 <div className="relative">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input type="text" 
                      className="w-full bg-gray-50 border border-gray-200 outline-none rounded-xl pl-10 pr-4 py-3 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all"
                      value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} required />
                 </div>
              </div>
              
              {/* Email */}
              <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-500">E-MAIL</label>
                 <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input type="email" 
                      className="w-full bg-gray-50 border border-gray-200 outline-none rounded-xl pl-10 pr-4 py-3 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all"
                      value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} required />
                 </div>
              </div>

              {/* Role */}
              <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-500">RÔLE</label>
                 <div className="relative opacity-60">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                    <input type="text" disabled
                      className="w-full bg-gray-100 border-none outline-none rounded-xl pl-10 pr-4 py-3 text-sm font-semibold text-slate-600 cursor-not-allowed"
                      value="Super Administrateur" />
                 </div>
              </div>

              {/* Téléphone */}
              <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-500">TÉLÉPHONE</label>
                 <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input type="tel" 
                      className="w-full bg-gray-50 border border-gray-200 outline-none rounded-xl pl-10 pr-4 py-3 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all"
                      value={formData.phone} onChange={(e) => handleInputChange('phone', e.target.value)} />
                 </div>
              </div>
           </div>
        </div>

        {/* Section 2: Sécurité */}
        <div className="bg-white rounded-[24px] border border-gray-100 p-6 sm:p-8 shadow-sm">
           <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                 <Lock size={20} strokeWidth={2.5}/>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Sécurité</h2>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
             
              {/* Left - Password update */}
              <div className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">MOT DE PASSE ACTUEL</label>
                    <input type="password" placeholder="Saisir le mot de passe actuel"
                      className="w-full bg-gray-50 border border-gray-200 outline-none rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all placeholder:text-gray-400 placeholder:font-medium"
                      value={passwordData.current_password} onChange={(e) => handlePasswordChange('current_password', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">NOUVEAU MOT DE PASSE</label>
                    <input type="password" placeholder="Remplir pour modifier le mot de passe"
                      className="w-full bg-gray-50 border border-gray-200 outline-none rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all placeholder:text-gray-400 placeholder:font-medium"
                      value={passwordData.new_password} onChange={(e) => handlePasswordChange('new_password', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">CONFIRMER LE MOT DE PASSE</label>
                    <input type="password" placeholder="Confirmer le nouveau mot de passe"
                      className="w-full bg-gray-50 border border-gray-200 outline-none rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all placeholder:text-gray-400 placeholder:font-medium"
                      value={passwordData.new_password_confirmation} onChange={(e) => handlePasswordChange('new_password_confirmation', e.target.value)} />
                 </div>
              </div>

             {/* Right - Toggles */}
             <div className="space-y-6 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-gray-100 pt-6 lg:pt-0 lg:pl-8">
                
                {/* 2FA Toggle */}
                <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm font-bold text-slate-800">Authentification 2FA</p>
                     <p className="text-xs font-medium text-gray-400">Protection supplémentaire (Requise)</p>
                   </div>
                   <div className="relative inline-block w-12 h-6 rounded-full bg-blue-600 transition-colors cursor-not-allowed">
                     <span className="absolute left-6 top-1 bg-white w-4 h-4 rounded-full transition-transform"></span>
                   </div>
                </div>

                <hr className="border-gray-100" />

                {/* Login Alerts Toggle */}
                <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm font-bold text-slate-800">Alertes de connexion</p>
                     <p className="text-xs font-medium text-gray-400">Notifier lors d'accès inhabituels</p>
                   </div>
                   <div className="relative inline-block w-12 h-6 rounded-full bg-gray-200 cursor-not-allowed transition-colors">
                     <span className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform shadow-sm"></span>
                   </div>
                </div>

             </div>
           </div>
        </div>

        {/* Section 3: Permissions Système */}
        <div className="bg-white rounded-[24px] border border-gray-100 p-6 sm:p-8 shadow-sm">
           <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                 <Settings size={20} strokeWidth={2.5}/>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Permissions Système</h2>
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {[
                 'Gestion des utilisateurs', 
                 'Accès financier', 
                 'Gestion des événements', 
                 'Administration système complète'
               ].map((perm, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-4 border border-blue-100 bg-blue-50/50 rounded-xl">
                      <div className="bg-blue-600 text-white rounded-md p-0.5">
                         <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                         </svg>
                      </div>
                      <span className="text-sm font-semibold text-slate-800">{perm}</span>
                  </div>
               ))}
           </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4">
           {/* Deactivate Link */}
           <button type="button" className="text-sm font-semibold text-red-500 hover:text-red-700 hover:underline transition-all order-2 sm:order-1">
             Désactiver le compte administrateur
           </button>

           {/* Buttons */}
           <div className="flex items-center gap-4 w-full sm:w-auto order-1 sm:order-2">
              <button 
                type="button"
                onClick={() => fetchProfile()} // Resets the data to last fetched
                className="w-full sm:w-auto px-6 py-3 bg-white border border-gray-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button 
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-[0_4px_14px_rgba(37,99,235,0.3)] hover:bg-blue-700 hover:shadow-[0_6px_20px_rgba(37,99,235,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                 {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                 Enregistrer les modifications
              </button>
           </div>
        </div>

      </form>
    </div>
  );
};

export default AdminProfile;
