import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./auth";
import api, { setUnauthorizedHandler } from "../Helpers/api";

// The session is owned by the server (HttpOnly cookie). On start-up we ask /auth/me who we are;
// nothing about the user is trusted from localStorage.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | authenticated | anonymous

  useEffect(() => {
    let cancelled = false;
    api.get("/auth/me")
      .then((res) => { if (!cancelled) { setUser(res.data); setStatus("authenticated"); } })
      .catch(() => { if (!cancelled) { setUser(null); setStatus("anonymous"); } });
    return () => { cancelled = true; };
  }, []);

  // Any 401 from the API (expired or revoked session) logs the user out locally.
  useEffect(() => {
    setUnauthorizedHandler(() => { setUser(null); setStatus("anonymous"); });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    setUser(res.data);
    setStatus("authenticated");
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  const value = useMemo(() => ({
    user,
    status,
    login,
    logout,
    hasRole: (...roles) => Boolean(user && roles.includes(user.role)),
  }), [user, status, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
