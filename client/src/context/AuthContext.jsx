import { createContext, useContext, useState } from "react";
import { api } from "../api";
const Ctx = createContext();
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const save = (d) => { localStorage.setItem("token", d.token); localStorage.setItem("user", JSON.stringify(d.user)); setUser(d.user); return d.user; };
  const login = async (email, password) => save(await api("/auth/login", { method: "POST", body: { email, password } }));
  const register = async (b) => save(await api("/auth/register", { method: "POST", body: b }));
  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("user"); setUser(null); };
  return <Ctx.Provider value={{ user, login, register, logout }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
