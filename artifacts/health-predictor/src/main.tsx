import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setBaseUrl } from "@workspace/api-client-react";

// In dev, Vite's proxy (see vite.config.ts) forwards /api to the local API
// server, so relative paths work with no base URL needed. In a real
// deployment (e.g. frontend on Vercel, API on Render) the frontend is on a
// different origin, so VITE_API_BASE_URL must be set at build time to the
// deployed API's origin (e.g. https://your-api.onrender.com). Without this,
// every API call silently 404s against the frontend's own domain.
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
if (apiBaseUrl) {
  setBaseUrl(apiBaseUrl);
} else if (import.meta.env.PROD) {
  console.warn(
    "VITE_API_BASE_URL is not set. API requests will be sent to this app's own origin, which will fail unless the API is served from the same domain.",
  );
}

createRoot(document.getElementById("root")!).render(<App />);
