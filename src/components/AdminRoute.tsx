import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRolesFromToken, isTokenValid } from "../utils/token";

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const roles = getRolesFromToken();
  const isAdmin = roles.includes("Admin") || roles.includes("SuperAdmin");

  if (!isAuthenticated || !isTokenValid()) {
    return <Navigate to="/admin-login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/products" replace />;
  }

  return <>{children}</>;
};

export default AdminRoute;
