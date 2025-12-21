import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD ? "/api" : "http://localhost:3000/api");

console.log("🔧 Axios Base URL:", baseURL);

const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

// Function to set auth token - will be called by components
let getTokenFunction = null;

export const setAuthTokenGetter = (fn) => {
  getTokenFunction = fn;
};

// Request interceptor - add Clerk token
axiosInstance.interceptors.request.use(
  async (config) => {
    console.log('🚀 API Request:', config.method.toUpperCase(), config.url);
    console.log('🚀 Full URL:', baseURL + config.url);
    
    // Try to get token from the registered function first
    if (getTokenFunction) {
      try {
        const token = await getTokenFunction();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log('🔑 Added Clerk token to request');
        } else {
          console.warn('⚠️ No Clerk token available');
        }
      } catch (error) {
        console.warn('❌ Failed to get Clerk token:', error);
      }
    } else if (window.Clerk?.session) {
      // Fallback to window.Clerk if available
      try {
        const token = await window.Clerk.session.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log('🔑 Added Clerk token from window.Clerk');
        }
      } catch (error) {
        console.warn('❌ Failed to get token from window.Clerk:', error);
      }
    } else {
      console.warn('⚠️ No auth token getter configured and window.Clerk not available');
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