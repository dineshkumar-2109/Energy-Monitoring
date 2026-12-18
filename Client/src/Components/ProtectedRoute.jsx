import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../Context/auth";
import { FullPageSpinner } from "./ui/Feedback";

// Client-side guard for nicer navigation only. The API enforces the real permissions.
// - not logged in  -> /login (and come back afterwards)
// - wrong role     -> /unauthorized
export default function ProtectedRoute({ roles, children }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;

  return children ?? <Outlet />;
}
