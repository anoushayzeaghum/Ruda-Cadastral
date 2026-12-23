import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import {
  clearAuthStorage,
  getAuthSessionExpiry,
  hasValidAuthSession,
} from "../../services/authStorage";

export default function ProtectedRoute() {
  const location = useLocation();
  const [authenticated, setAuthenticated] = useState(() => hasValidAuthSession());

  useEffect(() => {
    const checkSession = () => {
      setAuthenticated(hasValidAuthSession());
    };

    checkSession();

    const expiresAt = getAuthSessionExpiry();
    const remaining = expiresAt - Date.now();

    let expiryTimer;

    if (remaining > 0) {
      expiryTimer = window.setTimeout(() => {
        clearAuthStorage();
        setAuthenticated(false);
      }, remaining + 100);
    }

    window.addEventListener("storage", checkSession);

    return () => {
      if (expiryTimer) {
        window.clearTimeout(expiryTimer);
      }

      window.removeEventListener("storage", checkSession);
    };
  }, [location.pathname, location.search, location.hash]);

  if (!authenticated) {
    const redirectTo = `${location.pathname}${location.search}${location.hash}`;

    return (
      <Navigate
        to={`/login?redirectTo=${encodeURIComponent(redirectTo)}`}
        replace
      />
    );
  }

  return <Outlet />;
}
