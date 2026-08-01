import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, appointmentsTable, doctorsTable } from "@workspace/db";
import { CreateAppointmentBody, GetAppointmentParams, UpdateAppointmentParams, UpdateAppointmentBody, CancelAppointmentParams } from "@workspace/api-zod";
import { getUserIdFromRequest } from "../lib/auth";

const router: IRouter = Router();

function doctorToResponse(d: typeof doctorsTable.$inferSelect) {
  return {
    id: d.id,
    name: d.name,
    specialty: d.specialty,
    hospital: d.hospital,
    rating: d.rating,
    reviewCount: d.reviewCount,
    experience: d.experience,
    bio: d.bio,
    availability: d.availability,
    imageUrl: d.imageUrl ?? null,
    consultationFee: d.consultationFee,
  };
}

async function appointmentToResponse(a: typeof appointmentsTable.$inferSelect) {
  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, a.doctorId)).limit(1);
  return {
    id: a.id,
    userId: a.userId,
    doctorId: a.doctorId,
    doctor: doctor ? doctorToResponse(doctor) : null,
    date: a.date,
    time: a.time,
    status: a.status,
    reason: a.reason,
    notes: a.notes ?? null,
    createdAt: (a.createdAt as Date).toISOString(),
  };
}

router.get("/appointments", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const appointments = await db.select().from(appointmentsTable)
    .where(eq(appointmentsTable.userId, userId))
    .orderBy(appointmentsTable.date);

  const result = await Promise.all(appointments.map(appointmentToResponse));
  res.json(result);
});

router.post("/appointments", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { doctorId, date, time, reason, notes } = parsed.data;

  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, doctorId)).limit(1);
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  const [appointment] = await db.insert(appointmentsTable).values({
    userId,
    doctorId,
    date,
    time,
    reason,
    notes: notes ?? null,
    status: "scheduled",
  }).returning();

  res.status(201).json(await appointmentToResponse(appointment));
});

router.get("/appointments/:id", async (req, res): Promise<void> => {
  const params = GetAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [appointment] = await db.select().from(appointmentsTable)
    .where(eq(appointmentsTable.id, params.data.id))
    .limit(1);

  if (!appointment) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.json(await appointmentToResponse(appointment));
});

router.patch("/appointments/:id", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = UpdateAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [appointment] = await db.update(appointmentsTable)
    .set(parsed.data)
    .where(and(eq(appointmentsTable.id, params.data.id), eq(appointmentsTable.userId, userId)))
    .returning();

  if (!appointment) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.json(await appointmentToResponse(appointment));
});

router.delete("/appointments/:id", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = CancelAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [appointment] = await db.update(appointmentsTable)
    .set({ status: "cancelled" })
    .where(and(eq(appointmentsTable.id, params.data.id), eq(appointmentsTable.userId, userId)))
    .returning();

  if (!appointment) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.json({ message: "Appointment cancelled successfully" });
});

export default router;
