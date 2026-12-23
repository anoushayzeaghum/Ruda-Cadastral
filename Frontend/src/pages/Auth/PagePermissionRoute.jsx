import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  getStoredUser,
  getUserPagePermissions,
} from "../../services/userPermissions";
import { PagePermissionContext } from "./PagePermissionContext";

export default function PagePermissionRoute({ pageKey, children }) {
  const user = getStoredUser();
  const [permissionResult, setPermissionResult] = useState(null);

  useEffect(() => {
    if (user.role === "super_admin" || !user.id) return undefined;

    let active = true;

    getUserPagePermissions(user.id)
      .then((permissions) => {
        if (active) {
          setPermissionResult({ userId: user.id, permissions });
        }
      })
      .catch((error) => {
        if (active) {
          setPermissionResult({
            userId: user.id,
            error:
              error?.response?.data?.message ||
              error?.message ||
              "Unable to verify your page access.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [user.id, user.role]);

  if (user.role === "super_admin") {
    return (
      <PagePermissionContext.Provider value={{ isSuperAdmin: true, pageKey }}>
        {children}
      </PagePermissionContext.Provider>
    );
  }

  if (!user.id) {
    return (
      <div className="mx-auto mt-10 max-w-xl rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
        Your session is missing user details. Please sign in again.
      </div>
    );
  }

  if (!permissionResult || permissionResult.userId !== user.id) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        Checking page access…
      </div>
    );
  }

  if (permissionResult.error) {
    return (
      <div className="mx-auto mt-10 max-w-xl rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
        {permissionResult.error}
      </div>
    );
  }

  if (permissionResult.permissions?.[pageKey]?.read !== true) {
    return <Navigate to="/landing" replace />;
  }

  return (
    <PagePermissionContext.Provider
      value={{
        isSuperAdmin: false,
        pageKey,
        permissions: permissionResult.permissions,
      }}
    >
      {children}
    </PagePermissionContext.Provider>
  );
}
