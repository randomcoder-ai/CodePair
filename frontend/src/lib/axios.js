import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

const baseURL = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD ? "/api" : "http://localhost:3000/api");

console.log("🔧 Axios Base URL:", baseURL);

const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

// Request interceptor - add Clerk token
axiosInstance.interceptors.request.use(
  async (config) => {
    console.log('🚀 API Request:', config.method.toUpperCase(), config.url);
    console.log('🚀 Full URL:', baseURL + config.url);
    
    // Get Clerk token from window.__clerk_session_token if available
    if (window.Clerk) {
      try {
        const token = await window.Clerk.session?.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log('🔑 Added Clerk token to request');
        }
      } catch (error) {
        console.warn('Failed to get Clerk token:', error);
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.config?.url, error.response?.status, error.message);
    return Promise.reject(error);
  }
);

export default axiosInstance;