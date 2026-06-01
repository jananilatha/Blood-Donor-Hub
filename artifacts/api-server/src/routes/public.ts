import { Router } from "express";
import { db, donorsTable, bloodRequestsTable } from "@workspace/db";
import { eq, and, ilike, or, desc, count } from "drizzle-orm";
import { SearchPublicDonorsQueryParams, SubmitBloodRequestBody, RegisterPublicDonorBody } from "@workspace/api-zod";

const router = Router();

router.get("/public/donors", async (req, res) => {
  const parsed = SearchPublicDonorsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  const { bloodGroup, city, search, page = 1, limit = 12 } = parsed.data;
  const conditions = [eq(donorsTable.available, true)];

  if (bloodGroup) conditions.push(eq(donorsTable.bloodGroup, bloodGroup));
  if (city) conditions.push(ilike(donorsTable.city, `%${city}%`));
  if (search) {
    conditions.push(
      or(
        ilike(donorsTable.fullName, `%${search}%`),
        ilike(donorsTable.city, `%${search}%`),
      )!,
    );
  }

  const where = and(...conditions);
  const offset = (page - 1) * limit;

  const [data, totalResult] = await Promise.all([
    db
      .select({
        id: donorsTable.id,
        fullName: donorsTable.fullName,
        bloodGroup: donorsTable.bloodGroup,
        city: donorsTable.city,
        available: donorsTable.available,
        lastDonationDate: donorsTable.lastDonationDate,
      })
      .from(donorsTable)
      .where(where)
      .orderBy(desc(donorsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: count() }).from(donorsTable).where(where),
  ]);

  const total = totalResult[0]?.count ?? 0;
  res.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
});

router.post("/public/donors", async (req, res) => {
  const parsed = RegisterPublicDonorBody.safeParse(req.body);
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

router.post("/public/requests", async (req, res) => {
  const parsed = SubmitBloodRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.issues });
    return;
  }

  const { email, hospital, message, urgency, ...rest } = parsed.data;
  const [request] = await db
    .insert(bloodRequestsTable)
    .values({
      ...rest,
      email: email ?? null,
      hospital: hospital ?? null,
      message: message ?? null,
      urgency: urgency ?? "normal",
      status: "pending",
    })
    .returning();

  res.status(201).json(request);
});

export default router;
