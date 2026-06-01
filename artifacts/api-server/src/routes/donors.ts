import { Router } from "express";
import { db, donorsTable } from "@workspace/db";
import { eq, and, ilike, or, asc, desc, sql, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";
import {
  ListDonorsQueryParams,
  CreateDonorBody,
  UpdateDonorBody,
  GetDonorParams,
  UpdateDonorParams,
  DeleteDonorParams,
  ExportDonorsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/donors", requireAuth, async (req, res) => {
  const parsed = ListDonorsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  const {
    page = 1,
    limit = 12,
    search,
    bloodGroup,
    available,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = parsed.data;

  const conditions = [];

  if (search) {
    conditions.push(
      or(
        ilike(donorsTable.fullName, `%${search}%`),
        ilike(donorsTable.city, `%${search}%`),
        ilike(donorsTable.phone, `%${search}%`),
      ),
    );
  }

  if (bloodGroup) {
    conditions.push(eq(donorsTable.bloodGroup, bloodGroup));
  }

  if (available !== undefined) {
    conditions.push(eq(donorsTable.available, available));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  type DonorCol =
    | typeof donorsTable.fullName
    | typeof donorsTable.city
    | typeof donorsTable.bloodGroup
    | typeof donorsTable.createdAt
    | typeof donorsTable.age;

  const allowedSortCols: Record<string, DonorCol> = {
    fullName: donorsTable.fullName,
    city: donorsTable.city,
    bloodGroup: donorsTable.bloodGroup,
    createdAt: donorsTable.createdAt,
    age: donorsTable.age,
  };

  const sortCol: DonorCol = allowedSortCols[sortBy] ?? donorsTable.createdAt;
  const orderFn = sortOrder === "asc" ? asc : desc;

  const offset = (page - 1) * limit;

  const [data, totalResult] = await Promise.all([
    db.select().from(donorsTable).where(where).orderBy(orderFn(sortCol)).limit(limit).offset(offset),
    db.select({ count: count() }).from(donorsTable).where(where),
  ]);

  const total = totalResult[0]?.count ?? 0;

  res.json({
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});

router.post("/donors", requireAuth, async (req, res) => {
  const parsed = CreateDonorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.issues });
    return;
  }

  const { lastDonationDate, ...rest } = parsed.data;

  const [donor] = await db
    .insert(donorsTable)
    .values({
      ...rest,
      lastDonationDate: lastDonationDate ?? null,
    })
    .returning();

  res.status(201).json(donor);
});

router.get("/donors/export", requireAuth, async (req, res) => {
  const parsed = ExportDonorsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  const { bloodGroup, available } = parsed.data;
  const conditions = [];

  if (bloodGroup) conditions.push(eq(donorsTable.bloodGroup, bloodGroup));
  if (available !== undefined) conditions.push(eq(donorsTable.available, available));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const donors = await db.select().from(donorsTable).where(where).orderBy(desc(donorsTable.createdAt));

  const headers = ["ID", "Full Name", "Age", "Gender", "Blood Group", "Phone", "Email", "Address", "City", "Last Donation Date", "Available", "Registered At"];
  const rows = donors.map((d) => [
    d.id,
    `"${d.fullName}"`,
    d.age,
    d.gender,
    d.bloodGroup,
    d.phone,
    d.email,
    `"${d.address}"`,
    d.city,
    d.lastDonationDate ?? "",
    d.available ? "Yes" : "No",
    d.createdAt.toISOString(),
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=donors.csv");
  res.send(csv);
});

router.get("/donors/:id", requireAuth, async (req, res) => {
  const parsed = GetDonorParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid donor ID" });
    return;
  }

  const [donor] = await db.select().from(donorsTable).where(eq(donorsTable.id, parsed.data.id));
  if (!donor) {
    res.status(404).json({ error: "Donor not found" });
    return;
  }

  res.json(donor);
});

router.patch("/donors/:id", requireAuth, async (req, res) => {
  const paramParsed = UpdateDonorParams.safeParse({ id: Number(req.params.id) });
  if (!paramParsed.success) {
    res.status(400).json({ error: "Invalid donor ID" });
    return;
  }

  const bodyParsed = UpdateDonorBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Validation failed", details: bodyParsed.error.issues });
    return;
  }

  const existing = await db.select().from(donorsTable).where(eq(donorsTable.id, paramParsed.data.id)).limit(1);
  if (existing.length === 0) {
    res.status(404).json({ error: "Donor not found" });
    return;
  }

  const updateData = bodyParsed.data;
  const [updated] = await db
    .update(donorsTable)
    .set({
      ...updateData,
      lastDonationDate: updateData.lastDonationDate ?? null,
    })
    .where(eq(donorsTable.id, paramParsed.data.id))
    .returning();

  res.json(updated);
});

router.delete("/donors/:id", requireAuth, async (req, res) => {
  const parsed = DeleteDonorParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid donor ID" });
    return;
  }

  const existing = await db.select().from(donorsTable).where(eq(donorsTable.id, parsed.data.id)).limit(1);
  if (existing.length === 0) {
    res.status(404).json({ error: "Donor not found" });
    return;
  }

  await db.delete(donorsTable).where(eq(donorsTable.id, parsed.data.id));
  res.json({ message: "Donor deleted successfully" });
});

export default router;
