import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

/**
 * Auth — single source of truth for token signing/verification and password
 * hashing.
 *
 * JWT_SECRET is required. There is no fallback or default: signing tokens
 * with a guessable or missing secret defeats the point of using JWTs at
 * all, so the server refuses to start rather than run insecurely. Generate
 * one with `openssl rand -hex 32` and set it in your environment (see
 * .env.example) — never commit the real value.
 */
const JWT_SECRET: string = (() => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "JWT_SECRET must be set. Generate one with `openssl rand -hex 32` and " +
        "set it in your environment (Render dashboard, .env locally, etc.). " +
        "The server will not start without it — it's required to sign and " +
        "verify auth tokens.",
    );
  }
  return secret;
})();

const JWT_EXPIRES_IN = "7d";
const BCRYPT_ROUNDS = 12;

interface TokenPayload {
  userId: number;
}

export function signToken(userId: number): string {
  return jwt.sign({ userId } satisfies TokenPayload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function getUserIdFromRequest(req: {
  headers: { authorization?: string };
}): number | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as unknown as TokenPayload;
    return typeof payload.userId === "number" ? payload.userId : null;
  } catch {
    // Invalid signature, malformed token, or expired — all unauthenticated.
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

// --- Legacy password hash support -----------------------------------------
// Passwords were previously hashed with SHA-256 + a static salt (weak: no
// per-user salt, fast hash, easy offline brute force if the DB ever leaks).
// Existing users' stored hashes are still in that format. Rather than
// forcing every existing user to reset their password on this deploy, we
// verify against the legacy scheme when we see one (bcrypt hashes always
// start with "$2"), and transparently re-hash with bcrypt on successful
// login. New registrations always use bcrypt from the start.

function legacySha256Hash(password: string): string {
  return crypto
    .createHash("sha256")
    .update(password + "medisense_salt")
    .digest("hex");
}

function isBcryptHash(hash: string): boolean {
  return hash.startsWith("$2");
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (isBcryptHash(storedHash)) {
    const valid = await bcrypt.compare(password, storedHash);
    return { valid, needsRehash: false };
  }

  const valid = storedHash === legacySha256Hash(password);
  return { valid, needsRehash: valid };
}

