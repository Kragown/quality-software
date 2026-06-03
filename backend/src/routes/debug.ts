import { Router } from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

export const debugRouter = Router();

debugRouter.get("/error", requireAuth, requireAdmin, (_req, res) => {
  res.status(500).json({ message: "Internal server error" });
});
