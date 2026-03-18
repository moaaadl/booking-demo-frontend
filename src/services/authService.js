import api from "@/lib/api";

const splitEndpoints = (value, fallback) => {
  if (!value) return fallback;
  const parsed = value
    .split(",")
    .map((endpoint) => endpoint.trim())
    .filter(Boolean);
  return parsed.length ? parsed : fallback;
};

const LOGIN_ENDPOINTS = splitEndpoints(import.meta.env.VITE_LOGIN_ENDPOINTS, [
  "/login",
  "/auth/login",
  "/users/login",
]);

const REGISTER_ENDPOINTS = splitEndpoints(
  import.meta.env.VITE_REGISTER_ENDPOINTS,
  ["/register", "/auth/register", "/users/register"],
);

const extractAuthPayload = (data) => {
  if (!data || typeof data !== "object") {
    return { token: "", user: null };
  }

  const token =
    data.token ||
    data.accessToken ||
    data.access_token ||
    data?.data?.token ||
    data?.data?.accessToken ||
    data?.data?.access_token ||
    "";

  const user =
    data.user || data?.data?.user || data?.data?.data || data?.data || null;

  return { token, user };
};

const buildReadableError = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const message =
    data?.message ||
    data?.error ||
    (Array.isArray(data?.errors) ? data.errors[0] : "") ||
    error?.message ||
    "Une erreur est survenue.";

  const wrappedError = new Error(message);
  wrappedError.status = status;
  wrappedError.data = data;
  throw wrappedError;
};

const requestWithFallback = async (payload, endpoints) => {
  let latestError = null;

  for (const endpoint of endpoints) {
    try {
      const response = await api.post(endpoint, payload);
      const normalized = extractAuthPayload(response.data);
      return normalized;
    } catch (error) {
      latestError = error;
      const status = error?.response?.status;
      if (status !== 404) {
        buildReadableError(error);
      }
    }
  }

  if (latestError) {
    buildReadableError(latestError);
  }

  throw new Error("Aucun endpoint auth valide trouvé.");
};

export const loginUser = async (payload) =>
  requestWithFallback(payload, LOGIN_ENDPOINTS);

export const registerUser = async (payload) =>
  requestWithFallback(payload, REGISTER_ENDPOINTS);
