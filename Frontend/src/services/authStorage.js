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
