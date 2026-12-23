import { Navigate, Outlet } from "react-router-dom";
import { getStoredUser } from "../../services/userPermissions";

export default function SuperAdminRoute({ children }) {
  if (getStoredUser().role !== "super_admin") {
    return <Navigate to="/landing" replace />;
  }

  return children || <Outlet />;
}
