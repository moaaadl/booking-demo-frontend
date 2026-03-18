import httpClient from "../api/httpClient";

const splitEndpoints = (value, fallback) => {
  if (!value) {
    return fallback;
  }
  const parsed = value
    .split(",")
    .map((endpoint) => endpoint.trim())
    .filter(Boolean);

  return parsed.length ? parsed : fallback;
};

const GET_PROFILE_ENDPOINTS = splitEndpoints(
  import.meta.env.VITE_PROFILE_GET_ENDPOINTS,
  ["/users/profile", "/profile", "/users/me", "/auth/me"],
);

const UPDATE_PROFILE_ENDPOINTS = splitEndpoints(
  import.meta.env.VITE_PROFILE_UPDATE_ENDPOINTS,
  ["/users/profile", "/profile", "/users/me"],
);

const extractProfile = (responseData) => {
  if (!responseData) {
    return {};
  }

  if (responseData.data && typeof responseData.data === "object") {
    return responseData.data;
  }

  if (responseData.user && typeof responseData.user === "object") {
    return responseData.user;
  }

  return responseData;
};

const requestWithFallback = async (method, endpoints, payload) => {
  let latestError = null;

  for (const endpoint of endpoints) {
    try {
      const response = await httpClient.request({
        url: endpoint,
        method,
        data: payload,
      });
      return extractProfile(response.data);
    } catch (error) {
      latestError = error;
      const status = error?.response?.status;
      if (status !== 404) {
        const apiMessage = error?.response?.data?.message;
        throw new Error(apiMessage || error.message || "Erreur API");
      }
    }
  }

  throw new Error(
    latestError?.response?.data?.message ||
      "Endpoint de profil introuvable. Vérifiez VITE_PROFILE_*_ENDPOINTS.",
  );
};

export const getMyProfile = async () =>
  requestWithFallback("get", GET_PROFILE_ENDPOINTS);

export const updateMyProfile = async (payload) =>
  requestWithFallback("put", UPDATE_PROFILE_ENDPOINTS, payload);
