import api from "@/lib/api";

const extractAuthPayload = (data) => {
  const token = data?.token || data?.access_token || "";
  const user = data?.user || data?.data || null;
  return { token, user };
};

const handleApiError = (error) => {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Une erreur est survenue avec le serveur.";
  
  const err = new Error(message);
  err.status = error?.response?.status || 500;
  err.data = error?.response?.data;
  throw err;
};

export const loginUser = async (payload) => {
  try {
    const response = await api.post("/login", payload);
    return extractAuthPayload(response.data);
  } catch (error) {
    handleApiError(error);
  }
};

export const registerUser = async (payload) => {
  try {
    const response = await api.post("/register", payload);
    return extractAuthPayload(response.data);
  } catch (error) {
    handleApiError(error);
  }
};
