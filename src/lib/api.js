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

export default api;
