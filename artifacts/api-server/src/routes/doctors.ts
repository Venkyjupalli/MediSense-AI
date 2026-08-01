import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, doctorsTable } from "@workspace/db";
import { GetDoctorParams, GetDoctorsQueryParams } from "@workspace/api-zod";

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

router.get("/doctors", async (req, res): Promise<void> => {
  const query = GetDoctorsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let doctors = await db.select().from(doctorsTable).orderBy(doctorsTable.rating);

  if (query.data.specialty) {
    const spec = query.data.specialty.toLowerCase();
    doctors = doctors.filter((d) => d.specialty.toLowerCase().includes(spec));
  }

  res.json(doctors.map(doctorToResponse));
});

router.get("/doctors/:id", async (req, res): Promise<void> => {
  const params = GetDoctorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, params.data.id)).limit(1);
  if (!doctor) {
    res.status(404).json({ error: "Doctor not found" });
    return;
  }

  res.json(doctorToResponse(doctor));
});

export default router;
