import { useMemo, useState } from "react";
import { getAuthToken, setAuthToken } from "./api/httpClient";
import { getMyProfile, updateMyProfile } from "./services/profileService";
import "./App.css";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  name: "",
  email: "",
  phone: "",
  bio: "",
};

function Profile() {
  const [tokenInput, setTokenInput] = useState(getAuthToken() || "");
  const [form, setForm] = useState(EMPTY_FORM);
  const [rawProfile, setRawProfile] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const baseUrl = useMemo(
    () => import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
    [],
  );

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const onSaveToken = () => {
    setAuthToken(tokenInput.trim());
    setStatus({ type: "success", message: "Token enregistré localement." });
  };

  const loadProfile = async () => {
    setIsLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const profile = await getMyProfile();
      setRawProfile(profile);
      setForm({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        bio: profile.bio || "",
      });
      setStatus({ type: "success", message: "Profil chargé avec succès." });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message || "Impossible de charger le profil.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setStatus({ type: "", message: "" });

    const payload = {
      ...(rawProfile || {}),
      ...form,
    };

    Object.keys(payload).forEach((key) => {
      if (payload[key] === "") {
        delete payload[key];
      }
    });

    try {
      const updated = await updateMyProfile(payload);
      setRawProfile(updated);
      setStatus({ type: "success", message: "Profil mis à jour avec succès." });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message || "Impossible de mettre à jour le profil.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="profile-page">
      <section className="card">
        <h1>Gestion de profil utilisateur</h1>
        <p className="subtitle">
          Connecté au backend via <strong>{baseUrl}</strong>
        </p>

        <div className="token-box">
          <label htmlFor="token">Token JWT</label>
          <input
            id="token"
            name="token"
            value={tokenInput}
            onChange={(event) => setTokenInput(event.target.value)}
            placeholder="Collez votre token ici"
          />
          <button type="button" onClick={onSaveToken}>
            Enregistrer le token
          </button>
        </div>

        <div className="actions">
          <button type="button" onClick={loadProfile} disabled={isLoading}>
            {isLoading ? "Chargement..." : "Charger mon profil"}
          </button>
        </div>

        <form onSubmit={onSubmit} className="profile-form">
          <label>
            Prénom
            <input
              name="firstName"
              value={form.firstName}
              onChange={onChange}
              placeholder="Prénom"
            />
          </label>
          <label>
            Nom
            <input
              name="lastName"
              value={form.lastName}
              onChange={onChange}
              placeholder="Nom"
            />
          </label>
          <label>
            Nom complet / Username
            <input
              name="name"
              value={form.name}
              onChange={onChange}
              placeholder="Nom complet"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="email@domaine.com"
            />
          </label>
          <label>
            Téléphone
            <input
              name="phone"
              value={form.phone}
              onChange={onChange}
              placeholder="+212..."
            />
          </label>
          <label>
            Bio
            <textarea
              name="bio"
              value={form.bio}
              onChange={onChange}
              rows={3}
              placeholder="Petite biographie"
            />
          </label>

          <button type="submit" disabled={isSaving}>
            {isSaving ? "Enregistrement..." : "Mettre à jour le profil"}
          </button>
        </form>

        {status.message ? (
          <p className={`status ${status.type}`}>{status.message}</p>
        ) : null}

        {rawProfile ? (
          <details>
            <summary>Réponse backend (debug)</summary>
            <pre>{JSON.stringify(rawProfile, null, 2)}</pre>
          </details>
        ) : null}
      </section>
    </main>
  );
}

export default Profile;
