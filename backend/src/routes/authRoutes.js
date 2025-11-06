import express from "express";
import { clerkClient } from "@clerk/express";
import User from "../models/User.js";

const router = express.Router();

// Sync user from Clerk to MongoDB (can be called from frontend after sign-in)
router.post("/sync-user", async (req, res) => {
  try {
    const { clerkId } = req.body;

    if (!clerkId) {
      return res.status(400).json({ message: "Clerk ID is required" });
    }

    // Check if user already exists
    let user = await User.findOne({ clerkId });

    if (user) {
      return res.status(200).json({ user, message: "User already exists" });
    }

    // Get user info from Clerk
    const clerkUser = await clerkClient.users.getUser(clerkId);

    // Create user in MongoDB
    user = await User.create({
      clerkId: clerkId,
      name: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() || clerkUser.username || "User",
      email: clerkUser.emailAddresses[0]?.emailAddress || `${clerkId}@temp.com`,
      profileImage: clerkUser.imageUrl || "",
    });

    console.log("User synced successfully:", user.email);
    res.status(201).json({ user, message: "User synced successfully" });
  } catch (error) {
    console.error("Error in sync-user:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Clerk webhook to auto-sync users when they sign up
router.post("/webhook", async (req, res) => {
  try {
    const { type, data } = req.body;

    if (type === "user.created" || type === "user.updated") {
      const clerkId = data.id;

      let user = await User.findOne({ clerkId });

      const userData = {
        clerkId: clerkId,
        name: `${data.first_name || ""} ${data.last_name || ""}`.trim() || data.username || "User",
        email: data.email_addresses[0]?.email_address || `${clerkId}@temp.com`,
        profileImage: data.image_url || "",
      };

      if (user) {
        // Update existing user
        await User.findOneAndUpdate({ clerkId }, userData);
        console.log("User updated via webhook:", userData.email);
      } else {
        // Create new user
        await User.create(userData);
        console.log("User created via webhook:", userData.email);
      }
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error in webhook:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

export default router;
