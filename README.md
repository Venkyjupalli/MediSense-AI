# 🏥 MediSense-AI

A modern, full-stack AI-powered health symptom prediction web application built with React, TypeScript, and OpenAI integration. The system allows users to analyze symptoms, get real-world AI health predictions, book appointments, and consult with healthcare professionals — all through a clean and responsive interface.

**🔗 Live Demo:** [medi-sense-ai-health-predictor.vercel.app](https://medi-sense-ai-health-predictor.vercel.app/)

## 📋 Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Screenshots](#-screenshots)
- [AI Integration](#ai-integration)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [How to Run](#how-to-run)
- [Deployment](#-deployment)
- [How the AI Works](#how-the-ai-works)
  
---

## 📌 About the Project

**MediSense-AI** is a production-grade full-stack healthcare application built using **React + TypeScript** on the frontend and a **Node.js + TypeScript API server** on the backend. The system integrates **OpenAI** to deliver real-world accurate health predictions, symptom analysis, medicine recommendations, and doctor consultation guidance.

The project follows a modern monorepo architecture with separate packages for the API server, health predictor frontend, database layer, OpenAI integrations, shared libraries, and UI components — making it highly scalable and maintainable.

---

## ✨ Features

- 🔐 **User Authentication** — Secure register and login with JWT-based auth (`use-auth.tsx`)
- 📅 **Appointment Booking** — Full appointment management with backend API (`appointments.ts`)
- 🤖 **AI Symptom Analysis** — OpenAI-powered real-world symptom checker and disease prediction
- 💊 **Medicine Recommendations** — AI suggests relevant medicines based on predicted condition
- 👨‍⚕️ **Doctor Consultation** — Doctor management and consultation system (`doctors.ts`)
- 📊 **Dashboard** — Full analytics dashboard with charts (`dashboard.ts`, `chart.tsx`)
- 💡 **Health Tips** — AI-generated daily health tips (`tips.ts`)
- 📱 **Fully Responsive** — Mobile-friendly UI with `use-mobile.tsx` hook
- 🎨 **Advanced UI Components** — 30+ custom Shadcn UI components built in TypeScript
- 🔔 **Toast Notifications** — Real-time user feedback (`use-toast.ts`)
- 🗄️ **Database Integration** — Drizzle ORM with full database schema (`drizzle.config.ts`)
- ✅ **Type Safety** — Full TypeScript coverage across frontend and backend
- 🔁 **API Validation** — Zod schema validation (`api-zod`)

---

## 🤖 AI Integration

### Overview
The system uses **OpenAI API** integrated through dedicated server and client packages (`integrations-openai-ai-server` and `integrations-openai-ai-react`) to deliver real-world accurate health predictions and recommendations.

### What the AI Does

| Feature | Description |
|---------|-------------|
| 🔍 Symptom Checker | User enters symptoms → OpenAI identifies possible diseases with real-world accuracy |
| 💊 Medicine Recommendation | Based on predicted disease → AI suggests relevant medicines |
| 👨‍⚕️ Doctor Consultation | AI assesses severity → Recommends specialist if needed |
| 💡 Health Tips | AI generates personalized daily health and wellness tips |
| 📋 Health Analysis | Detailed health reports based on user data and symptoms |

### Key Highlights
- ✅ Powered by **OpenAI** for real-world accurate responses
- ✅ Dedicated **OpenAI integration packages** for both server and client
- ✅ Covers a **wide range of diseases and symptoms**
- ✅ Provides **actionable health recommendations**
- ✅ **Type-safe AI responses** with full TypeScript support
- ✅ Designed for **educational and reference purposes**

---

## 📁 Project Structure

```
AI-Health-Care/                         # Monorepo Root
│
├── artifacts/
│   └── api-server/                     # Backend API Server
│       └── src/
│           ├── lib/
│           │   └── logger.ts           # Server logging utility
│           ├── middlewares/            # Express middlewares
│           └── routes/
│               ├── appointments.ts     # Appointment routes
│               ├── auth.ts             # Authentication routes
│               ├── dashboard.ts        # Dashboard data routes
│               ├── doctors.ts          # Doctor management routes
│               ├── health.ts           # Health check routes
│               ├── openai.ts           # OpenAI integration routes
│               ├── symptoms.ts         # Symptom analysis routes
│               └── tips.ts             # Health tips routes
│
├── health-predictor/                   # Frontend Application
│   ├── public/                         # Static assets
│   └── src/
│       ├── components/
│       │   ├── layout/
│       │   │   ├── app-layout.tsx      # Main app layout
│       │   │   └── public-layout.tsx   # Public pages layout
│       │   └── ui/                     # 30+ UI components
│       │       ├── accordion.tsx
│       │       ├── alert-dialog.tsx
│       │       ├── button.tsx
│       │       ├── calendar.tsx
│       │       ├── card.tsx
│       │       ├── chart.tsx
│       │       ├── dialog.tsx
│       │       ├── form.tsx
│       │       └── ...and more
│       ├── hooks/
│       │   ├── use-auth.tsx            # Authentication hook
│       │   ├── use-mobile.tsx          # Mobile responsive hook
│       │   └── use-toast.ts            # Toast notifications hook
│       ├── pages/                      # Application pages
│       ├── App.tsx                     # Root component
│       ├── main.tsx                    # Entry point
│       ├── index.css                   # Global styles
│       ├── vite.config.ts              # Vite configuration
│       └── tsconfig.json               # TypeScript config
│
├── lib/                                # Shared Libraries
│   ├── api-client-react/               # React API client
│   ├── api-spec/                       # API specifications
│   ├── api-zod/                        # Zod validation schemas
│   └── db/                             # Database layer
│       ├── src/
│       └── drizzle.config.ts           # Drizzle ORM config
│
├── integrations-openai-ai-react/       # OpenAI React Integration
│   └── src/
│
├── integrations-openai-ai-server/      # OpenAI Server Integration
│   └── src/
│
├── mockup-sandbox/                     # UI Mockup Sandbox
│
├── package.json                        # Root package config
├── pnpm-workspace.yaml                 # PNPM workspace config
├── tsconfig.base.json                  # Base TypeScript config
└── tsconfig.json                       # Root TypeScript config
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | Frontend UI framework |
| TypeScript | Type-safe JavaScript |
| Vite | Fast build tool and dev server |
| Tailwind CSS | Utility-first CSS framework |
| Shadcn UI | Advanced reusable UI components |
| React Router | Client-side routing |
| Zod | Schema validation |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Backend runtime |
| TypeScript | Type-safe server code |
| Express.js | Web framework for API routes |
| Drizzle ORM | Type-safe database ORM |
| JWT | Secure user authentication |

### AI & Integrations
| Technology | Purpose |
|------------|---------|
| OpenAI API | AI-powered symptom analysis and health predictions |
| openai-ai-react | OpenAI React integration package |
| openai-ai-server | OpenAI server-side integration package |

### DevOps & Tools
| Technology | Purpose |
|------------|---------|
| PNPM Workspaces | Monorepo package management |
| Replit | Cloud development and deployment |
| Git | Version control |
| ESLint | Code linting |

---

## ▶️ How to Run

### Method 1 — Using PNPM (Recommended)
```bash
# Install dependencies
pnpm install

# Run the full project (frontend + backend)
pnpm dev
```

### Method 2 — Run Frontend Only
```bash
cd health-predictor
pnpm install
pnpm dev
```
App will open at `http://localhost:5173`

### Method 3 — Run Backend Only
```bash
cd artifacts/api-server
pnpm install
pnpm dev
```
API server will start at `http://localhost:3000`

---

## 🚀 Deployment

The API server and frontend deploy as two separate services, since this is a pnpm workspace monorepo.

### Backend → Render
A `render.yaml` Blueprint is included at the repo root. In the Render dashboard, create a new Blueprint from this repo (or configure a Web Service manually with the same settings):
- **Build command:** `corepack enable && pnpm install --frozen-lockfile && pnpm --filter @workspace/api-server run build`
- **Start command:** `node --enable-source-maps artifacts/api-server/dist/index.mjs`
- **Health check path:** `/api/healthz`
- **Required env vars** (set in the Render dashboard, not in git): `DATABASE_URL`, `JWT_SECRET` (generate with `openssl rand -hex 32`), `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`, `CORS_ALLOWED_ORIGINS` (your Vercel frontend URL)

### Frontend → Vercel
In the Vercel project settings, set **Root Directory** to `artifacts/health-predictor`. `vercel.json` in that directory declares the build/install commands; Vercel automatically installs from the repo root when it detects `pnpm-workspace.yaml` above the root directory.
- **Required env var:** `VITE_API_BASE_URL` — set this to your deployed Render API's URL (e.g. `https://medisense-api.onrender.com`) **before** building. Without it, the deployed frontend will call its own domain instead of the API and every request will fail. See `artifacts/health-predictor/.env.example`.
- **Currently deployed at:** [medi-sense-ai-health-predictor.vercel.app](https://medi-sense-ai-health-predictor.vercel.app/)

---

## 🧠 How the AI Works

```
User Enters Symptoms
        ↓
Frontend (React + TypeScript)
        ↓
API Request → openai.ts Route
        ↓
OpenAI Integration Server Package
        ↓
OpenAI API Processes Input
        ↓
┌────────────────────────────────────────┐
│  Predicts Disease / Condition          │
│  Suggests Medicine                     │
│  Recommends Doctor / Specialist        │
│  Generates Personalized Health Tips    │
└────────────────────────────────────────┘
        ↓
Type-Safe Response (Zod Validated)
        ↓
Results Displayed to User Instantly
```

The OpenAI integration is split into two dedicated packages:
- **`integrations-openai-ai-server`** — Handles server-side OpenAI API calls securely
- **`integrations-openai-ai-react`** — Provides React hooks and components for consuming AI responses on the frontend

---

> ⚠️ **Medical Disclaimer:** The AI predictions in this system are for educational and informational purposes only. They do not replace professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider for medical concerns.
