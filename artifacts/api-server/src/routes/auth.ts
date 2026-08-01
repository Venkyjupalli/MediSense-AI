import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { RegisterUserBody, LoginUserBody } from "@workspace/api-zod";
import { getUserIdFromRequest, signToken, hashPassword, verifyPassword } from "../lib/auth";
import { authRateLimiter } from "../lib/rateLimit";

const router: IRouter = Router();

function userToResponse(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    dateOfBirth: user.dateOfBirth ?? null,
    gender: user.gender ?? null,
    bloodType: user.bloodType ?? null,
    phone: user.phone ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/auth/register", authRateLimiter, async (req, res): Promise<void> => {
  try {
    const parsed = RegisterUserBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const { name, email, password, dateOfBirth, gender, phone } = parsed.data;

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);

    if (existing.length > 0) {
      res.status(400).json({ error: "Email already in use" });
      return;
    }

    const [user] = await db.insert(usersTable).values({
      name,
      email,
      passwordHash: await hashPassword(password),
      dateOfBirth: dateOfBirth ?? null,
      gender: gender ?? null,
      phone: phone ?? null,
    }).returning();

    res.status(201).json({ user: userToResponse(user), token: signToken(user.id) });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/auth/login", authRateLimiter, async (req, res): Promise<void> => {
  try {
    const parsed = LoginUserBody.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const { email, password } = parsed.data;

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const { valid, needsRehash } = await verifyPassword(password, user.passwordHash);

    if (!valid) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    if (needsRehash) {
      // Opportunistic upgrade from the legacy SHA-256 scheme to bcrypt now
      // that we know the plaintext password was correct. Best-effort: don't
      // fail the login if this write hiccups.
      try {
        await db
          .update(usersTable)
          .set({ passwordHash: await hashPassword(password) })
          .where(eq(usersTable.id, user.id));
      } catch (err) {
        console.error("Password rehash on login failed:", err);
      }
    }

    res.json({
      user: userToResponse(user),
      token: signToken(user.id),
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  res.json({ message: "Logged out successfully" });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    res.json(userToResponse(user));
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
