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

// FIXED: Specific origins instead of wildcard
const allowedOrigins = [
  "https://code-pair-eq48gkhn1-ayush-pandeys-projects-753ea1bb.vercel.app",
  "https://codepair.vercel.app", // Add your production domain
  "http://localhost:5173", // Local development
  "http://localhost:3000"
];

// Socket.IO configuration with specific origins
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST"]
  },
  transports: ['websocket', 'polling']
});

const __dirname = path.resolve();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// FIXED: Specific CORS configuration
app.use(cors({ 
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Health check BEFORE authentication middleware
app.get("/health", (req, res) => {
  res.status(200).json({ 
    msg: "api is up and running",
    timestamp: new Date().toISOString(),
    env: ENV.NODE_ENV,
    port: ENV.PORT || 10000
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
  console.log("✅ User connected:", socket.id);

  socket.on("join-session", (sessionId) => {
    socket.join(sessionId);
    console.log(`✅ User ${socket.id} joined session ${sessionId}`);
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
    console.log("❌ User disconnected:", socket.id);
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
      console.log(`🔗 Allowed Origins: ${allowedOrigins.join(", ")}`);
      console.log("=".repeat(50));
    });
  } catch (error) {
    console.error("💥 Error starting the server", error);
    process.exit(1);
  }
};

startServer();

export default app;