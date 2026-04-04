import React, { useState, useEffect } from 'react';
import { Save, User, Mail, Phone, Shield, Loader2 } from 'lucide-react';
import api from '@/lib/api';

/**
 * Page de profil de l'administrateur.
 * Charge les données réelles depuis l'API et permet leur mise à jour.
 */
const AdminProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [adminUser, setAdminUser] = useState(null);

  // Charger les données depuis l'API au montage
  useEffect(() => {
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
        // Fallback sur le localStorage si l'API est indisponible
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
          // Pas de données disponibles
        }
        console.error('Erreur lors du chargement du profil:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await api.post('/profile', formData);
      const updatedUser = response.data?.data || response.data;

      // Mettre à jour le localStorage avec les nouvelles données
      const localUser = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...localUser, ...formData }));

      setMessage({ type: 'success', text: 'Profil mis à jour avec succès !' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erreur lors de la mise à jour du profil.',
      });
    } finally {
      setSaving(false);
    }
  };

  /**
   * Initiales pour l'avatar.
   */
  const getInitials = () => {
    if (!formData.name) return 'A';
    return formData.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div>
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profil Admin</h1>
        <p className="text-sm text-gray-400 mt-1">Gérer vos informations personnelles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Carte profil */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4">
              {getInitials()}
            </div>
            <h3 className="text-base font-bold text-slate-900">
              {adminUser?.name || 'Administrateur'}
            </h3>
            <p className="text-sm text-gray-400 mt-0.5">{adminUser?.email || ''}</p>
            <span className="mt-3 inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
              ADMIN
            </span>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400">Rôle</span>
              <div className="flex items-center gap-1.5">
                <Shield size={14} className="text-blue-500" />
                <span className="font-medium text-slate-800 capitalize">
                  {adminUser?.role || 'admin'}
                </span>
              </div>
            </div>
            {adminUser?.created_at && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Membre depuis</span>
                <span className="font-medium text-slate-800">
                  {new Date(adminUser.created_at).toLocaleDateString('fr-FR', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Formulaire de mise à jour */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-base font-bold text-slate-900 mb-6">Informations personnelles</h2>

          {/* Message de retour */}
          {message.text && (
            <div
              className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nom */}
            <div>
              <label htmlFor="admin-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                Nom complet
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  id="admin-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Entrez votre nom"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Adresse email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  id="admin-email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Entrez votre email"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                />
              </div>
            </div>

            {/* Téléphone */}
            <div>
              <label htmlFor="admin-phone" className="block text-sm font-medium text-gray-700 mb-1.5">
                Téléphone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="tel"
                  id="admin-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Entrez votre numéro de téléphone"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setMessage({ type: '', text: '' })}
                className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#0088FF] text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                <span>{saving ? 'Enregistrement...' : 'Enregistrer'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
