import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getAuthToken, setAuthToken } from "@/lib/api";
import {
  changeMyPassword,
  getMyProfile,
  getProfileImage,
  updateMyProfile,
  updateMyNotifications,
  uploadMyProfilePhoto,
  deleteMyAccount,
} from "./services/profileService";
import { loginUser } from "./services/authService";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
};

const DEFAULT_NOTIFICATIONS = {
  reminders: true,
  newEvents: true,
};

const EMPTY_PASSWORD_FORM = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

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

const getInitials = (name, email) => {
  const source = (name || email || "U").trim();
  const parts = source.split(" ").filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  return (source.slice(0, 2) || "U").toUpperCase();
};

function Profile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [rawProfile, setRawProfile] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);
  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteForm, setDeleteForm] = useState({ email: "", password: "" });
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token || token === "undefined" || token === "null") {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const cachedUser = JSON.parse(localStorage.getItem("user") || "{}");
      setNotifications({
        ...DEFAULT_NOTIFICATIONS,
      });

      if (cachedUser && Object.keys(cachedUser).length > 0) {
        const cachedName = cachedUser.name;
        setRawProfile(cachedUser);
        setForm({
          name: cachedName || "",
          email: cachedUser.email || "",
          phone: cachedUser.phone || "",
        });
        setAvatarUrl(getProfileImage(cachedUser));
      }
    } catch {
      // ignore cache parse error
    }
  }, [navigate]);

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);
      try {
        const profile = await getMyProfile();
        setRawProfile(profile);
        const fullName = profile.name;
        setForm({
          name: fullName || "",
          email: profile.email || "",
          phone: profile.phone || "",
        });
        setAvatarUrl(getProfileImage(profile));
        setNotifications({
          ...DEFAULT_NOTIFICATIONS,
          ...(profile.notifications || {}),
        });
      } catch (error) {
        if (error?.status === 401) {
          setAuthToken("");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }

        setToast({
          type: "error",
          message: error.message || "Impossible de charger le profil.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleLogout = () => {
    setAuthToken("");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({ ...current, [name]: value }));
  };

  const handleNotificationToggle = async (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    try {
      await updateMyNotifications(updated);
    } catch {
      // Revert on failure
      setNotifications(notifications);
      setToast({ type: "error", message: "Impossible de mettre à jour les notifications." });
    }
  };

  const saveProfile = async ({ showSuccessToast = true } = {}) => {
    setIsSaving(true);

    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
      };

      const updated = await updateMyProfile(payload);

      setRawProfile(updated);
      setAvatarUrl(getProfileImage(updated) || avatarUrl);
      localStorage.setItem("user", JSON.stringify(updated));
      window.dispatchEvent(new Event("profileUpdated"));
      if (showSuccessToast) {
        setToast({ type: "success", message: "Profil mis à jour avec succès." });
      }
      return { ok: true, updated };
    } catch (error) {
      const message = error.message || "Impossible de mettre à jour le profil.";
      setToast({ type: "error", message });
      return { ok: false, message };
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await saveProfile();
  };

  const handleSaveAll = async () => {
    const wantsPasswordChange =
      passwordForm.newPassword ||
      passwordForm.confirmPassword ||
      passwordForm.currentPassword;

    const profileResult = await saveProfile({
      showSuccessToast: !wantsPasswordChange,
    });

    if (!profileResult.ok) {
      return;
    }

    if (!wantsPasswordChange) {
      return;
    }

    if (
      passwordForm.newPassword ||
      passwordForm.confirmPassword ||
      passwordForm.currentPassword
    ) {
      const normalizedCurrentPassword = passwordForm.currentPassword.trim();
      const normalizedNewPassword = passwordForm.newPassword.trim();
      const normalizedConfirmPassword = passwordForm.confirmPassword.trim();
      const finalConfirmPassword =
        normalizedConfirmPassword || normalizedNewPassword;

      if (
        !normalizedCurrentPassword ||
        !normalizedNewPassword
      ) {
        setToast({
          type: "error",
          message:
            "Profil enregistré, mais saisissez le mot de passe actuel et le nouveau mot de passe.",
        });
        return;
      }

      try {
        await changeMyPassword({
          currentPassword: normalizedCurrentPassword,
          newPassword: normalizedNewPassword,
          confirmPassword: finalConfirmPassword,
        });

        const { token, user } = await loginUser({
          email: form.email,
          password: normalizedNewPassword,
        });

        if (token) {
          setAuthToken(token);
          localStorage.setItem("token", token);
        }
        if (user) {
          localStorage.setItem("user", JSON.stringify(user));
        }

        setPasswordForm(EMPTY_PASSWORD_FORM);
        setToast({
          type: "success",
          message: "Profil et mot de passe mis à jour avec succès.",
        });
      } catch (error) {
        setToast({
          type: "error",
          message:
            error.message ||
            "Profil enregistré, mais mot de passe non modifié. Vérifiez l'endpoint backend de changement de mot de passe.",
        });
        return;
      }
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError("");
    if (!deleteForm.email || !deleteForm.password) {
      setDeleteError("Veuillez remplir tous les champs.");
      return;
    }
    setIsDeleting(true);
    try {
      await deleteMyAccount({ email: deleteForm.email, password: deleteForm.password });
      handleLogout();
    } catch (error) {
      setDeleteError(error.message || "Email ou mot de passe incorrect.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedPhoto(file);
    setAvatarUrl(URL.createObjectURL(file));
  };

  const handleUploadPhoto = async () => {
    if (!selectedPhoto) return;

    setIsUploading(true);
    try {
      const updated = await uploadMyProfilePhoto(selectedPhoto, {
        name: form.name,
        email: form.email,
        phone: form.phone,
      });

      const refreshed = await getMyProfile().catch(() => updated);
      setRawProfile(refreshed);
      setAvatarUrl(getProfileImage(refreshed) || avatarUrl);
      localStorage.setItem("user", JSON.stringify(refreshed || {}));
      window.dispatchEvent(new Event("profileUpdated"));
      setSelectedPhoto(null);
      setToast({ type: "success", message: "Photo de profil mise à jour." });
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "Échec de l’upload de la photo.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen grid place-items-center bg-[#F4F7FB]">
        <div className="flex items-center gap-3 text-slate-500">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          Chargement de votre espace personnel...
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#F4F7FB] text-gray-900">
      <Navbar />
      <div className="flex-1 overflow-y-auto relative">
        {toast && (
          <div
            className="fixed right-7 top-8 bg-[#1d1d1f] text-white px-5 py-3.5 rounded-xl text-[13px] font-medium flex items-center gap-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] z-[999]"
            style={{
              animation: "slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {toast.type === "success" ? <CheckIcon /> : <XIcon />}
            {toast.message}
          </div>
        )}

        <main className="max-w-3xl mx-auto px-6 py-10 space-y-4">
          <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">
            Mon profil
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Mettez à jour vos informations personnelles.
          </p>
          {rawProfile ? (
            <p className="text-xs text-slate-400 mt-1">
              Connecté : {rawProfile.email || rawProfile.name || "N/A"}
            </p>
          ) : null}
        </div>

        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full bg-[#2A8BE7] text-white font-bold grid place-items-center overflow-hidden text-sm">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={() => setAvatarUrl("")}
                />
              ) : (
                getInitials(form.name, form.email)
              )}
            </div>
            <div className="min-w-0">
              <p className="text-base font-semibold text-slate-800 truncate">
                {form.name || "Utilisateur"}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {form.email || "email@eventify.com"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() =>
                selectedPhoto ? handleUploadPhoto() : fileInputRef.current?.click()
              }
              disabled={isUploading}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-[#0088FF] border border-[#D8E7FA] hover:bg-[#F3F8FF] transition disabled:opacity-60"
            >
              {isUploading
                ? "Upload..."
                : selectedPhoto
                  ? "Envoyer la photo"
                  : "Modifier la photo"}
            </button>
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3"
        >
          <p className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">
            Informations personnelles
          </p>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 block">
              Nom complet
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Prénom Nom"
              className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 block">
              Adresse e-mail
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="nom@eventify.ma"
              className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 block">
              Téléphone
            </label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+212 6 XX XX XX XX"
              className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800"
            />
          </div>
        </form>

        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
          <p className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">
            Sécurité
          </p>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 block">
              Mot de passe actuel
            </label>
            <input
              type="password"
              name="currentPassword"
              value={passwordForm.currentPassword}
              onChange={handlePasswordChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl outline-none text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 block">
              Nouveau mot de passe
            </label>
            <input
              type="password"
              name="newPassword"
              value={passwordForm.newPassword}
              onChange={handlePasswordChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl outline-none text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 block">
              Confirmer le mot de passe
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={passwordForm.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl outline-none text-sm"
            />
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <p className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase mb-2">
            Notifications
          </p>

          <div className="flex items-center justify-between py-3 border-b border-slate-100">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                Rappels d'événements
              </p>
              <p className="text-xs text-slate-400">Reçois une alerte 24h avant</p>
            </div>
            <button
              type="button"
              onClick={() => handleNotificationToggle("reminders")}
              className={`relative w-11 h-6 rounded-full transition cursor-pointer ${
                notifications.reminders ? "bg-emerald-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${
                  notifications.reminders ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                Nouveaux événements
              </p>
              <p className="text-xs text-slate-400">
                Sois informé des nouvelles publications
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleNotificationToggle("newEvents")}
              className={`relative w-11 h-6 rounded-full transition cursor-pointer ${
                notifications.newEvents ? "bg-emerald-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${
                  notifications.newEvents ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <p className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase mb-2">
            Compte
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left py-3 text-sm font-medium text-slate-600 border-b border-slate-100 hover:text-slate-800"
          >
            Se déconnecter
          </button>
          <button
            type="button"
            className="w-full text-left py-3 text-sm font-medium text-red-500 hover:text-red-600 cursor-pointer"
            onClick={() => {
              setDeleteForm({ email: form.email, password: "" });
              setDeleteError("");
              setShowDeleteModal(true);
            }}
          >
            Supprimer mon compte
          </button>
        </section>

        <div className="sticky bottom-6 z-10 w-full mt-6 drop-shadow-lg">
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className="w-full py-3.5 bg-[#0057FF] hover:bg-[#004BE6] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm shadow-[0_8px_20px_-6px_rgba(0,87,255,0.4)] transition-all duration-200"
          >
            {isSaving ? "Enregistrement..." : "Enregistrer les modifications"}
          </button>
        </div>
      </main>
      <Footer />
      </div>

      {/* ── Delete account modal ── */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowDeleteModal(false); }}
        >
          <div
            className="bg-white rounded-2xl shadow-[0_24px_60px_-12px_rgba(0,0,0,0.2)] w-full max-w-md p-6 space-y-5"
            style={{ animation: "slideInUp 0.25s cubic-bezier(0.16,1,0.3,1)" }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[18px] font-black text-slate-900 leading-tight">
                  Supprimer mon compte
                </h2>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Cette action est irréversible. Confirmez avec vos identifiants.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="text-slate-300 hover:text-slate-500 transition-colors cursor-pointer shrink-0 mt-0.5"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Fields */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 block">
                  Adresse e-mail
                </label>
                <input
                  type="email"
                  value={deleteForm.email}
                  onChange={(e) => setDeleteForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="nom@eventify.ma"
                  className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-red-100 focus:border-red-300 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 block">
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={deleteForm.password}
                  onChange={(e) => setDeleteForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-[#F8F9FB] border border-transparent rounded-xl focus:ring-2 focus:ring-red-100 focus:border-red-300 outline-none transition-all text-sm placeholder:text-gray-400 text-gray-800"
                />
              </div>
            </div>

            {/* Error */}
            {deleteError && (
              <div className="flex items-center gap-2 px-3 py-2.5 bg-red-50 border border-red-100 rounded-xl">
                <XIcon />
                <p className="text-xs font-semibold text-red-600">{deleteError}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm shadow-red-200 cursor-pointer"
              >
                {isDeleting
                  ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />Suppression...</span>
                  : "Supprimer définitivement"
                }
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1);    }
        }
      `}</style>
    </div>
  );
}

export default Profile;
