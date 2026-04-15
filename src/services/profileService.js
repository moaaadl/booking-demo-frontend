import api from "@/lib/api";

const extractProfile = (responseData) => {
  return responseData?.user || responseData?.data || responseData || {};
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

export const getProfileImage = (profile) => {
  if (!profile || typeof profile !== "object") return "";
  return profile.avatar_url || profile.avatar || profile.photoUrl || profile.photo || "";
};

export const getMyProfile = async () => {
  try {
    const response = await api.get("/profile");
    return extractProfile(response.data);
  } catch (error) {
    handleApiError(error);
  }
};

export const updateMyProfile = async (payload) => {
  try {
    const response = await api.post("/profile", payload);
    return extractProfile(response.data);
  } catch (error) {
    handleApiError(error);
  }
};

export const uploadMyProfilePhoto = async (file, profilePayload = {}) => {
  const formData = new FormData();
  formData.append("avatar", file);

  Object.entries(profilePayload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, String(value));
    }
  });

  try {
    const response = await api.post("/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return extractProfile(response.data);
  } catch (error) {
    handleApiError(error);
  }
};

export const changeMyPassword = async ({ currentPassword, newPassword, confirmPassword }) => {
  const payload = {
    current_password: currentPassword,
    new_password: newPassword,
    new_password_confirmation: confirmPassword || newPassword,
  };

  try {
    const response = await api.post("/change-password", payload);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const updateMyNotifications = async (notifications) => {
  try {
    const response = await api.put("/profile/notifications", notifications);
    return response.data?.notifications || response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const deleteMyAccount = async ({ email, password }) => {
  try {
    const response = await api.delete("/user", { data: { email, password } });
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};
