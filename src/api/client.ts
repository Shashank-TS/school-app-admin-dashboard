import axios from "axios";
import { useAuthStore } from "../store/auth.store";

// Pointing to your existing Node.js local server
const API_BASE_URL = "http://localhost:5000/api"; 

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request Interceptor: Attach Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Expirations
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Ignore 401s on the /me route to prevent infinite loops on initial load
    if (error.response?.status === 401 && originalRequest.url.includes("/users/me")) {
      return Promise.reject(error); 
    }

    // Auto-logout on invalid tokens for protected routes
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.warn("Session expired. Logging out...");
      
      localStorage.removeItem("access_token");
      
      const logout = useAuthStore.getState().logout;
      if (logout) logout();
    }

    return Promise.reject(error);
  }
);