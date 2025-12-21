import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD ? "/api" : "http://localhost:3000/api");

console.log("🔧 Axios Base URL:", baseURL);
console.log("🔧 Environment Variables:", {
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_BACKEND_URL: import.meta.env.VITE_BACKEND_URL,
  PROD: import.meta.env.PROD
});

const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

// Debug interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    console.log('🚀 API Request:', config.method.toUpperCase(), config.url);
    console.log('🚀 Full URL:', config.baseURL + config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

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