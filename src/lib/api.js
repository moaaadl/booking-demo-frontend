import axios from "axios";

const TOKEN_KEYS = ["eventefy_token", "token", "authToken", "accessToken"];

export const getAuthToken = () => {
  for (const key of TOKEN_KEYS) {
    const value = localStorage.getItem(key);
    if (value && value !== "undefined" && value !== "null") {
      return value;
    }
  }
  return "";
};

export const setAuthToken = (token) => {
  if (!token) {
    TOKEN_KEYS.forEach((key) => localStorage.removeItem(key));
    return;
  }
  localStorage.setItem("eventefy_token", token);
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize storage image URLs so they always point to the correct backend host.
// The backend generates URLs using APP_URL (e.g. http://localhost:8000) which
// may differ from the host the browser is actually using to reach the API.
const BACKEND_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api")
  .replace(/\/api\/?$/, "");

export const resolveStorageUrl = (url) => {
  if (!url) return url;
  // Already an absolute URL pointing to the correct origin — return as-is
  if (url.startsWith(BACKEND_ORIGIN)) return url;
  // Replace any other origin prefix with the correct one (covers localhost:8000, 127.0.0.1:8000, etc.)
  if (url.includes("/storage/")) {
    const storagePath = url.substring(url.indexOf("/storage/"));
    return BACKEND_ORIGIN + storagePath;
  }
  return url;
};

export default api;
