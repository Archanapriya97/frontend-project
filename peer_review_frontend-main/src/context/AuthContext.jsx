import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { http } from "../api/client";
import { isDemoToken } from "../api/demoService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("prp_token"));
  const [user, setUser] = useState(() => {
    const cached = localStorage.getItem("prp_user");
    return cached ? JSON.parse(cached) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function hydrate() {
      if (!token) {
        setLoading(false);
        return;
      }

      if (isDemoToken(token) && user) {
        setLoading(false);
        return;
      }

      try {
        const response = await http.get("/auth/me");
        const freshUser = response.data.data.user;
        setUser(freshUser);
        localStorage.setItem("prp_user", JSON.stringify(freshUser));
      } catch (_error) {
        localStorage.removeItem("prp_token");
        localStorage.removeItem("prp_user");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    hydrate();
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token),
      login: ({ token: authToken, user: authUser }) => {
        setToken(authToken);
        setUser(authUser);
        localStorage.setItem("prp_token", authToken);
        localStorage.setItem("prp_user", JSON.stringify(authUser));
      },
      logout: () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("prp_token");
        localStorage.removeItem("prp_user");
      },
    }),
    [loading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
