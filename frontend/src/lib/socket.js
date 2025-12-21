import { io } from "socket.io-client";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ||
  (import.meta.env.PROD ? "https://codepair-4u7v.onrender.com" : "http://localhost:3000");

console.log("🔌 Connecting to Socket.IO:", BACKEND_URL);
  
export const socket = io(BACKEND_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ['websocket', 'polling']
});

export default socket;