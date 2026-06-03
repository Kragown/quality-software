import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { signToken, tokenCookieOptions } from "../lib/auth.js";
import { pickAllowedFields, profileUpdateFields, publicUserSelect } from "../lib/pickFields.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || user.passwordHash !== password) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin
  });

  res.cookie("token", token, tokenCookieOptions);
  res.json({
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      phone: user.phone,
      role: user.role,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt
    }
  });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
  });
  res.json({ message: "Logged out" });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: publicUserSelect
  });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json(user);
});

authRouter.put("/me", requireAuth, async (req, res) => {
  const data = pickAllowedFields(req.body, profileUpdateFields);
  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data,
    select: publicUserSelect
  });
  res.json(user);
});
