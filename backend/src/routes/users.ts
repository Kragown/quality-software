import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { pickAllowedFields, profileUpdateFields, publicUserSelect } from "../lib/pickFields.js";
import { canAccessResource, requireAdmin, requireAuth } from "../middleware/auth.js";

export const usersRouter = Router();

usersRouter.get("/", requireAuth, requireAdmin, async (_req, res) => {
  const users = await prisma.user.findMany({
    select: publicUserSelect,
    orderBy: { createdAt: "desc" }
  });
  res.json(users);
});

usersRouter.get("/:id", requireAuth, requireAdmin, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(req.params.id) },
    select: {
      ...publicUserSelect,
      vehicles: true,
      orders: { include: { vehicle: true } }
    }
  });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json(user);
});

usersRouter.put("/:id", requireAuth, async (req, res) => {
  const userId = Number(req.params.id);
  if (!canAccessResource(userId, req.user!)) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }

  const data = pickAllowedFields(req.body, profileUpdateFields);
  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: publicUserSelect
  });
  res.json(user);
});
