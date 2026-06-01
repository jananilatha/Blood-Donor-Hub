import { Router } from "express";
import { db, donorsTable, bloodRequestsTable } from "@workspace/db";
import { eq, sql, desc, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";
import { GetRecentDonorsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/dashboard/stats", async (_req, res) => {
  const [
    totalResult,
    availableResult,
    bloodGroupResult,
    cityResult,
    monthlyResult,
    requestsResult,
  ] = await Promise.all([
    db.select({ count: count() }).from(donorsTable),
    db.select({ count: count() }).from(donorsTable).where(eq(donorsTable.available, true)),
    db
      .select({
        bloodGroup: donorsTable.bloodGroup,
        count: count(),
      })
      .from(donorsTable)
      .groupBy(donorsTable.bloodGroup)
      .orderBy(desc(count())),
    db
      .select({
        city: donorsTable.city,
        count: count(),
      })
      .from(donorsTable)
      .groupBy(donorsTable.city)
      .orderBy(desc(count()))
      .limit(10),
    db
      .select({
        month: sql<string>`to_char(created_at, 'YYYY-MM')`,
        count: count(),
      })
      .from(donorsTable)
      .groupBy(sql`to_char(created_at, 'YYYY-MM')`)
      .orderBy(sql`to_char(created_at, 'YYYY-MM')`)
      .limit(12),
    db.select({ count: count() }).from(bloodRequestsTable),
  ]);

  const total = totalResult[0]?.count ?? 0;
  const available = availableResult[0]?.count ?? 0;
  const totalRequests = requestsResult[0]?.count ?? 0;

  res.json({
    totalDonors: total,
    availableDonors: available,
    unavailableDonors: total - available,
    totalRequests,
    bloodGroupStats: bloodGroupResult.map((r) => ({ bloodGroup: r.bloodGroup, count: r.count })),
    cityCounts: cityResult.map((r) => ({ city: r.city, count: r.count })),
    monthlyRegistrations: monthlyResult.map((r) => ({ month: r.month, count: r.count })),
  });
});

router.get("/dashboard/recent", requireAuth, async (req, res) => {
  const parsed = GetRecentDonorsQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 5) : 5;

  const donors = await db
    .select()
    .from(donorsTable)
    .orderBy(desc(donorsTable.createdAt))
    .limit(limit);

  res.json(donors);
});

export default router;
