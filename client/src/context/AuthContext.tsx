import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { PublicUser } from "@xmas/shared";
import { api } from "../lib/api";

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<PublicUser>;
  signup: (
    username: string,
    password: string,
    confirmPassword: string,
  ) => Promise<PublicUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const response = await api.get<{ user: PublicUser | null }>("/me");
    setUser(response.user);
  }, []);

  useEffect(() => {
    let active = true;

    api
      .get<{ user: PublicUser | null }>("/me")
      .then((response) => {
        if (active) {
          setUser(response.user);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const response = await api.post<{ user: PublicUser }>("/auth/login", {
      username,
      password,
    });
    setUser(response.user);
    return response.user;
  }, []);

  const signup = useCallback(
    async (username: string, password: string, confirmPassword: string) => {
      const response = await api.post<{ user: PublicUser }>("/auth/signup", {
        username,
        password,
        confirmPassword,
      });
      setUser(response.user);
      return response.user;
    },
    [],
  );

  const logout = useCallback(async () => {
    await api.post<{ ok: boolean }>("/auth/logout");
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, signup, logout, refresh }),
    [user, loading, login, signup, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
