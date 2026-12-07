import { createContext, useContext, useState, useEffect } from "react";
import backendAPI from "../helper/apiRequstsHelper";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    backendAPI.get("/auth/me", { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setUser(data.user); })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const login = async (email, password) => {
    await backendAPI.post("/auth/login", { email, password });
    const { data } = await backendAPI.get("/auth/me");
    setUser(data.user);
  };

  const logout = async () => {
    await backendAPI.post("/auth/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
