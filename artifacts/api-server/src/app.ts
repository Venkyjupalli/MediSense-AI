import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Restrict cross-origin requests to an explicit allowlist rather than
// accepting any origin. In production, set CORS_ALLOWED_ORIGINS to the
// deployed frontend's URL (e.g. your Vercel domain) — without it, only
// local dev origins are allowed and the deployed frontend's requests will
// be rejected by the browser.
const allowedOrigins = (
  process.env.CORS_ALLOWED_ORIGINS ?? "http://localhost:5173,http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!process.env.CORS_ALLOWED_ORIGINS && process.env.NODE_ENV === "production") {
  console.warn(
    "CORS_ALLOWED_ORIGINS is not set in production — only localhost origins " +
      "are allowed, so requests from the deployed frontend will be blocked.",
  );
}

class CorsOriginError extends Error {}

app.use(
  cors({
    origin(origin, callback) {
      // Requests with no Origin header (curl, server-to-server, health
      // checks) aren't subject to CORS and are always allowed.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new CorsOriginError(`Not allowed by CORS: ${origin}`));
    },
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

// Global error handler — must be last and must have 4 args for Express to
// recognize it as an error handler. Without this, any thrown/passed error
// (including CORS rejections above) falls through to Express's default
// handler, which returns an HTML page containing the full stack trace and
// internal file paths — an information disclosure bug, not just ugly output.
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: express.NextFunction,
  ) => {
    if (err instanceof CorsOriginError) {
      res.status(403).json({ error: "Origin not allowed" });
      return;
    }

    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  },
);

export default app;
