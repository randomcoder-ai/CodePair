import express from "express";
import path from "path";
import cors from "cors";
import { serve } from "inngest/express";
import { clerkMiddleware } from "@clerk/express";
import { createServer } from "http";
import { Server } from "socket.io";

import { ENV } from "./lib/env.js";
import { connectDB } from "./lib/db.js";
import { inngest, functions } from "./lib/inngest.js";

import chatRoutes from "./routes/chatRoutes.js";
import sessionRoutes from "./routes/sessionRoute.js";
import authRoutes from "./routes/authRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

const app = express();
const httpServer = createServer(app);

// Socket.IO configuration with CORS
const io = new Server(httpServer, {
  cors: {
    origin: ENV.CLIENT_URL || "*",
    credentials: true,
    methods: ["GET", "POST"]
  },
  transports: ['websocket', 'polling']
});

const __dirname = path.resolve();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ 
  origin: ENV.CLIENT_URL || "*", 
  credentials: true 
}));

// Health check BEFORE authentication middleware
app.get("/health", (req, res) => {
  res.status(200).json({ 
    msg: "api is up and running",
    timestamp: new Date().toISOString(),
    env: ENV.NODE_ENV,
    port: ENV.PORT || 3000
  });
});

// Apply Clerk middleware
app.use(clerkMiddleware());

// API Routes
app.use("/api/inngest", serve({ client: inngest, functions }));
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/ai", aiRoutes);

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({ 
    message: "Route not found",
    path: req.path,
    method: req.method
  });
});

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-session", (sessionId) => {
    socket.join(sessionId);
    console.log(`User ${socket.id} joined session ${sessionId}`);
  });

  socket.on("code-change", ({ sessionId, code, userId }) => {
    socket.to(sessionId).emit("code-update", { code, userId });
  });

  socket.on("language-change", ({ sessionId, language, userId }) => {
    socket.to(sessionId).emit("language-update", { language, userId });
  });

  socket.on("output-change", ({ sessionId, output, userId }) => {
    socket.to(sessionId).emit("output-update", { output, userId });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const startServer = async () => {
  try {
    await connectDB();
    
    const PORT = ENV.PORT || 10000;
    httpServer.listen(PORT, "0.0.0.0", () => {
      console.log("=".repeat(50));
      console.log(`🚀 Server is running on port: ${PORT}`);
      console.log(`📡 Environment: ${ENV.NODE_ENV}`);
      console.log(`🔗 CLIENT_URL: ${ENV.CLIENT_URL || "Not set"}`);
      console.log(`✅ Routes registered:`);
      console.log(`   - GET  /health`);
      console.log(`   - *    /api/auth/*`);
      console.log(`   - *    /api/chat/*`);
      console.log(`   - *    /api/sessions/*`);
      console.log(`   - *    /api/ai/*`);
      console.log(`   - POST /api/inngest`);
      console.log("=".repeat(50));
    });
  } catch (error) {
    console.error("💥 Error starting the server", error);
    process.exit(1);
  }
};

startServer();

export default app;