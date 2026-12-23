const AUTH_STORAGE_KEYS = [
  "accessToken",
  "refreshToken",
  "user",
  "sessionExpiresAt",
  "access_token",
  "refresh_token",
  "token",
  "role",
  "user_email",
  "user_id",
  "user_name",
  "user_role",
];

export const clearAuthStorage = () => {
  AUTH_STORAGE_KEYS.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
};

export const clearPersistentAuthStorage = () => {
  AUTH_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
};

const getJwtExpiry = (token) => {
  if (!token) return 0;

  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return 0;

    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));

    return payload?.exp ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
};

export const getAuthSessionExpiry = () => {
  const token = sessionStorage.getItem("accessToken");
  if (!token) return 0;

  const clientExpiry = Number(sessionStorage.getItem("sessionExpiresAt") || 0);
  const jwtExpiry = getJwtExpiry(token);

  if (clientExpiry && jwtExpiry) {
    return Math.min(clientExpiry, jwtExpiry);
  }

  return clientExpiry || jwtExpiry || 0;
};

export const hasValidAuthSession = () => {
  const token = sessionStorage.getItem("accessToken");
  const expiresAt = getAuthSessionExpiry();

  if (!token || !expiresAt || Date.now() >= expiresAt) {
    clearAuthStorage();
    return false;
  }

  return true;
};
