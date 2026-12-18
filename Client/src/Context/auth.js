import { createContext, useContext } from "react";

export const ROLES = { Admin: "Admin", Manager: "Manager", Employee: "Employee" };

export const AuthContext = createContext(null);

// { user, status, login, logout, hasRole } – see AuthProvider.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
