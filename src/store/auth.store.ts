import { create } from "zustand";
import { api } from "../api/client";

// The User type must match what the UI expects
type User = {
  id: string;
  role: "PRINCIPAL" | "ADMIN" | "TEACHER" | "STUDENT" | "PARENT" | "SCHOOL_ADMIN";
  school_id: string;
  name: string; // The UI looks for this
  email: string;
  is_profile_complete: boolean;
};

type AuthState = {
  user: User | null;
  isLoading: boolean;
  login: (token: string) => Promise<void>;
  fetchMe: () => Promise<void>;
  logout: () => void;
  hydrate: () => Promise<void>; 
};
  
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true, 

  hydrate: async () => {
    set({ isLoading: true });
    try {
      const token = localStorage.getItem("access_token");
      if (token) {
        await get().fetchMe(); 
      } else {
        set({ isLoading: false });
      }
    } catch (err) {
      console.error("Hydration failed", err);
      set({ isLoading: false });
    }
  },

  login: async (token) => {
    localStorage.setItem("access_token", token);
    await get().fetchMe();
  },

  fetchMe: async () => {
    set({ isLoading: true }); 
    try {
      const res = await api.get("/users/me");
      
      // LOGIC: This will look for ANY variation of name the backend sends
      const userData = {
        ...res.data,
        // It checks 'full_name' first, then 'name', and finally 'User'
        name: res.data.full_name || res.data.name || 'User' 
      };

      set({ user: userData, isLoading: false });
    } catch (err: any) {
      console.error("FETCH ME ERROR:", err);
      set({ user: null, isLoading: false });
    }
  },

  logout: () => {
    try {
      localStorage.removeItem("access_token");
      set({ user: null, isLoading: false });
      window.location.href = "/login";
    } catch (err) {
      console.error("Logout error", err);
    }
  }
}));