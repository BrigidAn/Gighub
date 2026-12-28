import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./AuthContext";
import type { Role } from "../api/types";

export function RequireAuth({ role }: { role?: Role }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}