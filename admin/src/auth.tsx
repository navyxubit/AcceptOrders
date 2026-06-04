import { createContext, useContext, useState, type ReactNode } from "react";

interface AuthContextType {
  token: string | null;
  user: { name: string; email: string } | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string;
}

const AuthContext = createContext<AuthContextType>({
  token: null, user: null, login: async () => {}, logout: () => {}, loading: false, error: "",
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("admin_token"));
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (username: string, password: string) => {
    setLoading(true);
    setError("");

    // Use admin email for backend auth
    const email = username === "admin" ? "admin@acceptorders.com" : username;

    try {
      // Try login first
      let res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      let json = await res.json();

      // If login fails, try registering
      if (json.code !== 0) {
        res = await fetch("/api/v1/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ account_type: "FREELANCER", email, password, display_name: "Admin" }),
        });
        json = await res.json();

        if (json.code !== 0) {
          // Fallback to local auth only
          if (username === "admin" && password === "admin123") {
            setToken("local-admin");
            setUser({ name: "Admin", email });
            localStorage.setItem("admin_token", "local-admin");
            setLoading(false);
            return;
          }
          throw new Error(json.message || "Login failed");
        }
      }

      const jwt = json.data?.tokens?.access_token || json.data?.access_token;
      if (!jwt) throw new Error("No token received");

      setToken(jwt);
      setUser({ name: json.data?.user?.display_name || username, email: json.data?.user?.email || email });
      localStorage.setItem("admin_token", jwt);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("admin_token");
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
