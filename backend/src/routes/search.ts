import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const searchRouter = Router();

searchRouter.get("/", requireAuth, async (req, res) => {
  const q = String(req.query.q || "");
  const orders = await prisma.repairOrder.findMany({
    where: {
      ...(req.user!.isAdmin ? {} : { userId: req.user!.id }),
      OR: [{ title: { contains: q } }, { description: { contains: q } }]
    },
    include: { vehicle: { select: { plateNumber: true } } },
    orderBy: { createdAt: "desc" }
  });
  res.json(
    orders.map((order) => ({
      id: order.id,
      title: order.title,
      description: order.description,
      status: order.status,
      totalPrice: order.totalPrice,
      plateNumber: order.vehicle?.plateNumber ?? null
    }))
  );
});
