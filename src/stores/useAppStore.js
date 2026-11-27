import { create } from "zustand";

let toastTimer = null;

export const useAppStore = create((set) => ({
  isLoading: false,
  notice: "",

  setLoading: (loading) => set({ isLoading: Boolean(loading) }),

  showNotice: (message, duration = 2600) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ notice: message });
    toastTimer = setTimeout(() => {
      set({ notice: "" });
      toastTimer = null;
    }, duration);
  },

  clearNotice: () => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ notice: "" });
  },
}));
