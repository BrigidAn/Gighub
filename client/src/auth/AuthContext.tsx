import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { clearToken, getToken, setToken } from "../api/token";
import type { AuthResponse, CurrentUser } from "../api/types";

type AuthContextValue = {
  user: CurrentUser | null;
  isLoading: boolean;
  login: (response: AuthResponse) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(() => getToken() !== null);

  // On first load: if there's a saved token, check it with the API
  useEffect(() => {
    if (!getToken()) return;

    apiFetch<CurrentUser>("/api/auth/me")
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setIsLoading(false));
  }, []);

  // Log out when apiFetch reports an expired token
  useEffect(() => {
    function handleLogout() {
      setUser(null);
      queryClient.clear();
    }

    window.addEventListener("auth:logout", handleLogout);
    return () => window.removeEventListener("auth:logout", handleLogout);
  }, [queryClient]);

  function login(response: AuthResponse) {
    setToken(response.token);
    setUser({
      id: response.userId,
      displayName: response.displayName,
      role: response.role,
    });
  }

  function logout() {
    clearToken();
    setUser(null);
    queryClient.clear();
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}