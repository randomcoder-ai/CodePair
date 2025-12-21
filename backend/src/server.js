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
const io = new Server(httpServer, {
  cors: {
    origin: ENV.CLIENT_URL || "*",
    credentials: true,
  },
});

const __dirname = path.resolve();

// middleware
app.use(express.json());
app.use(cors({ origin: ENV.CLIENT_URL || "*", credentials: true }));
app.use(clerkMiddleware());

app.use("/api/inngest", serve({ client: inngest, functions }));
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/ai", aiRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ msg: "api is up and running" });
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

// Serve static files in production
if (ENV.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
  });
}

const startServer = async () => {
  try {
    await connectDB();
    
    // For local development only
    if (ENV.NODE_ENV !== "production") {
      httpServer.listen(ENV.PORT || 3000, () => console.log("Server is running on port:", ENV.PORT || 3000));
    }
  } catch (error) {
    console.error("💥 Error starting the server", error);
    process.exit(1);
  }
};

// Start server for local development
if (ENV.NODE_ENV !== "production") {
  startServer();
}

// IMPORTANT: Export for Vercel serverless
export default app;