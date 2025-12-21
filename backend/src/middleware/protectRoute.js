import { clerkClient } from "@clerk/express";
import User from "../models/User.js";

export const protectRoute = async (req, res, next) => {
  try {
    // Manually check auth without redirect middleware
    const auth = req.auth;
    if (!auth || !auth.userId) {
      return res.status(401).json({ message: "Unauthorized - no valid session" });
    }

    const clerkId = auth.userId;

    // find user in db by clerk ID
    let user = await User.findOne({ clerkId });

    // If user doesn't exist in MongoDB, create them automatically
    if (!user) {
      try {
        console.log("User not found in DB, fetching from Clerk...");
        
        // Get user info from Clerk
        const clerkUser = await clerkClient.users.getUser(clerkId);
        
        const userData = {
          clerkId: clerkId,
          name: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() || clerkUser.username || "User",
          email: clerkUser.emailAddresses[0]?.emailAddress || `${clerkId}@temp.com`,
          profileImage: clerkUser.imageUrl || "",
        };

        // Use findOneAndUpdate with upsert to handle race conditions
        user = await User.findOneAndUpdate(
          { clerkId: clerkId },
          { $setOnInsert: userData },
          { upsert: true, new: true }
        );
        
        console.log("User created/found successfully:", user.email);
      } catch (createError) {
        // If duplicate key error, try to find the user again
        if (createError.code === 11000) {
          console.log("Duplicate key error, refetching user...");
          user = await User.findOne({ clerkId });
          if (user) {
            console.log("User found after duplicate error:", user.email);
          }
        }
        
        if (!user) {
          console.error("Error creating user:", createError);
          return res.status(500).json({ message: "Failed to create user profile" });
        }
      }
    }

    // attach user to req
    req.user = user;

    next();
  } catch (error) {
    console.error("Error in protectRoute middleware", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
  },
];
