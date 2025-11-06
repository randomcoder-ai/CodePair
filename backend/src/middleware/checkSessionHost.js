import Session from "../models/Session.js";

export const checkSessionHost = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    const userId = req.user._id;

    if (!sessionId) {
      return res.status(400).json({ error: "Session ID is required" });
    }

    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Check if the user is the host (interviewer)
    if (session.host.toString() !== userId.toString()) {
      return res.status(403).json({ error: "Only the session host can access AI features" });
    }

    // Attach session to request for use in controller
    req.session = session;
    next();
  } catch (error) {
    console.log("Error in checkSessionHost middleware:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
