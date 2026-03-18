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
  [
    "/profile",
    "/user",
    "/user/profile",
    "/users/profile",
    "/users/me",
    "/auth/me",
    "/auth/user",
  ],
);

const UPDATE_PROFILE_ENDPOINTS = splitEndpoints(
  import.meta.env.VITE_PROFILE_UPDATE_ENDPOINTS,
  [
    "/profile",
    "/profile/update",
    "/user",
    "/user/profile",
    "/users/profile",
    "/users/update-profile",
    "/auth/profile",
  ],
);

const PHOTO_UPLOAD_ENDPOINTS = splitEndpoints(
  import.meta.env.VITE_PROFILE_PHOTO_ENDPOINTS,
  [
    "/profile",
    "/profile/update",
    "/user",
    "/user/profile",
    "/users/profile",
    "/users/update-profile",
    "/auth/profile",
    "/users/profile/photo",
    "/profile/photo",
    "/users/me/photo",
    "/users/avatar",
    "/profile/avatar",
  ],
);

const PASSWORD_UPDATE_ENDPOINTS = splitEndpoints(
  import.meta.env.VITE_PASSWORD_UPDATE_ENDPOINTS,
  [
    "/change-password",
    "/password/change",
    "/password/update",
    "/profile/password",
    "/user/password",
    "/users/password",
    "/auth/change-password",
    "/auth/password/change",
    "/auth/password/update",
    // Note: endpoints génériques comme /profile supprimés pour éviter les faux positifs.
    // Configurez VITE_PASSWORD_UPDATE_ENDPOINTS dans votre .env avec le bon endpoint Laravel.
  ],
);

const COMBINED_PHOTO_UPLOAD_ENDPOINTS = Array.from(
  new Set([...PHOTO_UPLOAD_ENDPOINTS, ...UPDATE_PROFILE_ENDPOINTS]),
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

export const getProfileImage = (profile) => {
  if (!profile || typeof profile !== "object") {
    return "";
  }

  return (
    profile.avatar_url ||
    profile.photoUrl ||
    profile.photo ||
    profile.avatar ||
    profile.profileImage ||
    profile.image ||
    ""
  );
};

const requestWithFallback = async (
  methods,
  endpoints,
  payload,
  extraConfig = {},
) => {
  const methodList = Array.isArray(methods) ? methods : [methods];
  let latestError = null;

  for (const endpoint of endpoints) {
    for (const method of methodList) {
      try {
        const response = await httpClient.request({
          url: endpoint,
          method,
          data: payload,
          ...extraConfig,
        });
        return extractProfile(response.data);
      } catch (error) {
        latestError = error;
        const status = error?.response?.status;
        if (status !== 404 && status !== 405) {
          const apiMessage = error?.response?.data?.message;
          const wrappedError = new Error(
            apiMessage || error.message || "Erreur API",
          );
          wrappedError.status = status;
          throw wrappedError;
        }
      }
    }
  }

  throw new Error(
    latestError?.response?.data?.message ||
      "Endpoint de profil introuvable. Vérifiez VITE_PROFILE_*_ENDPOINTS.",
  );
};

export const getMyProfile = async () =>
  requestWithFallback(["get"], GET_PROFILE_ENDPOINTS);

export const updateMyProfile = async (payload) =>
  requestWithFallback(
    ["put", "patch", "post"],
    UPDATE_PROFILE_ENDPOINTS,
    payload,
  );

export const uploadMyProfilePhoto = async (file, profilePayload = {}) => {
  const formData = new FormData();
  formData.append("avatar", file);

  Object.entries(profilePayload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, String(value));
    }
  });

  return await requestWithFallback(
    ["post", "put", "patch"],
    COMBINED_PHOTO_UPLOAD_ENDPOINTS,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
};

export const changeMyPassword = async ({
  currentPassword,
  newPassword,
  confirmPassword,
}) => {
  const payload = {
    current_password: currentPassword,
    password: newPassword,
    password_confirmation: confirmPassword || newPassword,
  };

  try {
    return await requestWithFallback(
      ["post"],
      PASSWORD_UPDATE_ENDPOINTS,
      payload,
    );
  } catch (error) {
    throw error;
  }
};
