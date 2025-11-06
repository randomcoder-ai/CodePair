import express from "express";
import { explainCode, reviewCode } from "../controllers/aiController.js";
import { protectRoute } from "../middleware/protectRoute.js";
import { checkSessionHost } from "../middleware/checkSessionHost.js";

const router = express.Router();

// AI features restricted to session host (interviewer) only
router.post("/explain", protectRoute, checkSessionHost, explainCode);
router.post("/review", protectRoute, checkSessionHost, reviewCode);

export default router;
