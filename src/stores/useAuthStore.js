import { create } from "zustand";
import { clearStoredAuth, getStoredAuth, setStoredAuth } from "@/lib/authToken";
import { loginAdmin, logoutAdmin } from "@/lib/api/auth";

const initialSession = getStoredAuth();

export const useAuthStore = create((set) => ({
  user: initialSession?.user || null,
  token: initialSession?.token || null,
  isAuthenticated: Boolean(initialSession?.token),

  login: async (username, password) => {
    const session = await loginAdmin(username, password);
    set({
      user: session.user,
      token: session.token,
      isAuthenticated: true,
    });
    setStoredAuth(session);
    return session;
  },

  logout: async () => {
    await logoutAdmin();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
    clearStoredAuth();
  },
}));
