import { Router } from "express";
import { db, bloodRequestsTable } from "@workspace/db";
import { eq, and, desc, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";
import {
  ListBloodRequestsQueryParams,
  UpdateBloodRequestParams,
  UpdateBloodRequestBody,
  DeleteBloodRequestParams,
} from "@workspace/api-zod";


const router = Router();

router.get("/requests", requireAuth, async (req, res) => {
  const parsed = ListBloodRequestsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  const { page = 1, limit = 12, status, bloodGroup, urgency } = parsed.data;
  const conditions = [];

  if (status) conditions.push(eq(bloodRequestsTable.status, status));
  if (bloodGroup) conditions.push(eq(bloodRequestsTable.bloodGroup, bloodGroup));
  if (urgency) conditions.push(eq(bloodRequestsTable.urgency, urgency));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (page - 1) * limit;

  const [data, totalResult] = await Promise.all([
    db
      .select()
      .from(bloodRequestsTable)
      .where(where)
      .orderBy(desc(bloodRequestsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: count() }).from(bloodRequestsTable).where(where),
  ]);

  const total = totalResult[0]?.count ?? 0;
  res.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
});

router.patch("/requests/:id", requireAuth, async (req, res) => {
  const paramParsed = UpdateBloodRequestParams.safeParse({ id: Number(req.params.id) });
  if (!paramParsed.success) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  const bodyParsed = UpdateBloodRequestBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }

  const existing = await db
    .select()
    .from(bloodRequestsTable)
    .where(eq(bloodRequestsTable.id, paramParsed.data.id))
    .limit(1);

  if (existing.length === 0) {
    res.status(404).json({ error: "Blood request not found" });
    return;
  }

  const [updated] = await db
    .update(bloodRequestsTable)
    .set({ ...bodyParsed.data })
    .where(eq(bloodRequestsTable.id, paramParsed.data.id))
    .returning();

  res.json(updated);
});

router.delete("/requests/:id", requireAuth, async (req, res) => {
  const parsed = DeleteBloodRequestParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request ID" });
    return;
  }

  const existing = await db
    .select()
    .from(bloodRequestsTable)
    .where(eq(bloodRequestsTable.id, parsed.data.id))
    .limit(1);

  if (existing.length === 0) {
    res.status(404).json({ error: "Blood request not found" });
    return;
  }

  await db.delete(bloodRequestsTable).where(eq(bloodRequestsTable.id, parsed.data.id));
  res.json({ message: "Blood request deleted successfully" });
});

export default router;
