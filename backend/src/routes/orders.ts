import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const ordersRouter = Router();

ordersRouter.get("/", requireAuth, async (req, res) => {
  const orders = await prisma.repairOrder.findMany({
    where: req.user!.isAdmin ? undefined : { userId: req.user!.id },
    include: {
      user: { select: { id: true, displayName: true, email: true } },
      vehicle: true,
      comments: {
        include: { user: { select: { id: true, displayName: true } } },
        orderBy: { createdAt: "asc" }
      }
    },
    orderBy: { createdAt: "desc" }
  });
  res.json(orders);
});

ordersRouter.get("/:id", requireAuth, async (req, res) => {
  const order = await prisma.repairOrder.findFirst({
    where: {
      id: Number(req.params.id),
      ...(req.user!.isAdmin ? {} : { userId: req.user!.id })
    },
    include: {
      user: { select: { id: true, displayName: true, email: true } },
      vehicle: true,
      comments: {
        include: { user: { select: { id: true, displayName: true } } },
        orderBy: { createdAt: "asc" }
      }
    }
  });
  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }
  res.json(order);
});

ordersRouter.post("/:id/comments", requireAuth, async (req, res) => {
  const orderId = Number(req.params.id);
  const order = await prisma.repairOrder.findFirst({
    where: {
      id: orderId,
      ...(req.user!.isAdmin ? {} : { userId: req.user!.id })
    }
  });
  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }

  const content = String(req.body.content || "").slice(0, 2000);
  const comment = await prisma.comment.create({
    data: {
      orderId,
      userId: req.user!.id,
      content
    },
    include: { user: { select: { id: true, displayName: true } } }
  });
  res.status(201).json(comment);
});
