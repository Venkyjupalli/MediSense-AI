import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, predictionsTable, appointmentsTable } from "@workspace/db";
import { getUserIdFromRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/dashboard/stats", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const [checksResult] = await db.select({ count: count() }).from(predictionsTable).where(eq(predictionsTable.userId, userId));
  const [apptResult] = await db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.userId, userId));

  const upcomingAppts = await db.select().from(appointmentsTable)
    .where(eq(appointmentsTable.userId, userId));
  const upcoming = upcomingAppts.filter((a) => a.status === "scheduled").length;

  const recentPredictions = await db.select().from(predictionsTable)
    .where(eq(predictionsTable.userId, userId))
    .orderBy(predictionsTable.createdAt);

  const lastCheck = recentPredictions[recentPredictions.length - 1];
  const recentConditions = recentPredictions.slice(-3).flatMap((p) => {
    const conds = p.possibleConditions as { name: string }[];
    return conds.slice(0, 1).map((c) => c.name);
  });

  const totalChecks = Number(checksResult?.count ?? 0);
  const healthScore = Math.max(40, 100 - totalChecks * 2 - (upcoming * 5));

  res.json({
    totalChecks,
    appointmentsBooked: Number(apptResult?.count ?? 0),
    upcomingAppointments: upcoming,
    healthScore: Math.min(100, healthScore),
    lastCheckDate: lastCheck ? (lastCheck.createdAt as Date).toISOString() : null,
    recentConditions,
  });
});

router.get("/dashboard/recent-activity", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const predictions = await db.select().from(predictionsTable)
    .where(eq(predictionsTable.userId, userId))
    .orderBy(predictionsTable.createdAt);

  const appointments = await db.select().from(appointmentsTable)
    .where(eq(appointmentsTable.userId, userId))
    .orderBy(appointmentsTable.createdAt);

  const activities = [
    ...predictions.map((p) => ({
      id: p.id * 100,
      type: "symptom_check",
      title: "Symptom Check Completed",
      description: `Analyzed ${p.symptoms.length} symptom(s) — ${p.urgencyLevel} urgency`,
      timestamp: (p.createdAt as Date).toISOString(),
      icon: "activity",
    })),
    ...appointments.map((a) => ({
      id: a.id * 100 + 1,
      type: "appointment",
      title: a.status === "scheduled" ? "Appointment Scheduled" : `Appointment ${a.status}`,
      description: `${a.date} at ${a.time} — ${a.reason}`,
      timestamp: (a.createdAt as Date).toISOString(),
      icon: "calendar",
    })),
  ];

  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  res.json(activities.slice(0, 10));
});

export default router;
