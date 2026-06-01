import { Router, type Request } from "express";
import bcrypt from "bcrypt";
import { db, adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, signToken, type AuthPayload } from "../middlewares/auth.js";
import { AdminLoginBody } from "@workspace/api-zod";

const router = Router();

router.post("/auth/login", async (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { username, password } = parsed.data;

  const admin = await db.select().from(adminsTable).where(eq(adminsTable.username, username)).limit(1);
  if (admin.length === 0) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, admin[0].passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = signToken({ adminId: admin[0].id, username: admin[0].username });
  res.json({ token, admin: { id: admin[0].id, username: admin[0].username } });
});

router.post("/auth/logout", requireAuth, (_req, res) => {
  res.json({ message: "Logged out successfully" });
});

router.get("/auth/me", requireAuth, (req, res) => {
  const admin = (req as Request & { admin: AuthPayload }).admin;
  res.json({ id: admin.adminId, username: admin.username });
});

export default router;
