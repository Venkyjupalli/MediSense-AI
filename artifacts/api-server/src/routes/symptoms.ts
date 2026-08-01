import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, predictionsTable } from "@workspace/db";
import { AnalyzeSymptomsBody, GetPredictionParams } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import { getUserIdFromRequest } from "../lib/auth";
import { aiRateLimiter } from "../lib/rateLimit";

const router: IRouter = Router();

interface Condition {
  name: string;
  probability: number;
  description: string;
  specialists: string[];
}

interface AIAnalysisResult {
  conditions: Condition[];
  urgencyLevel: "low" | "medium" | "high" | "critical";
  recommendation: string;
}

async function analyzeWithAI(
  symptoms: string[],
  duration: string,
  severity: string,
  additionalNotes: string | null | undefined,
  age: number | null | undefined,
  gender: string | null | undefined
): Promise<AIAnalysisResult> {
  const prompt = `You are a clinical decision support AI. Analyze the following patient symptom report and return a structured JSON response.

Patient Information:
- Symptoms: ${symptoms.join(", ")}
- Duration: ${duration}
- Severity: ${severity}
${age ? `- Age: ${age}` : ""}
${gender ? `- Gender: ${gender}` : ""}
${additionalNotes ? `- Additional notes: ${additionalNotes}` : ""}

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "conditions": [
    {
      "name": "Condition Name",
      "probability": 0.85,
      "description": "2-3 sentence clinical description of this condition and how it relates to the symptoms",
      "specialists": ["Specialist Type 1", "Specialist Type 2"]
    }
  ],
  "urgencyLevel": "low" | "medium" | "high" | "critical",
  "recommendation": "Clear, actionable recommendation for the patient (2-3 sentences)"
}

Rules:
- List 2-4 most likely conditions, sorted by probability descending
- Probability should be a decimal between 0.0 and 1.0
- urgencyLevel meanings: low=monitor at home, medium=see GP within a week, high=see doctor within 24-48h, critical=seek emergency care immediately
- Be clinically accurate but use accessible language in descriptions
- Recommendation should be warm, clear, and actionable
- Always note "Consult a healthcare professional" as this is not a substitute for medical advice`;

  const response = await openai.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    max_completion_tokens: 2048,
    messages: [
      {
        role: "system",
        content: "You are a clinical decision support AI. Return only valid JSON with no markdown formatting.",
      },
      { role: "user", content: prompt },
    ],
    stream: false,
  });

  const content = response.choices[0]?.message?.content ?? "";

  try {
    const parsed = JSON.parse(content) as AIAnalysisResult;
    return parsed;
  } catch {
    // Fallback if JSON parse fails
    return {
      conditions: [
        {
          name: "Symptom Complex — Requires Evaluation",
          probability: 0.7,
          description: "Your combination of symptoms requires professional evaluation to determine the underlying cause accurately.",
          specialists: ["General Practitioner"],
        },
      ],
      urgencyLevel: severity === "severe" ? "high" : "medium",
      recommendation: "Please consult a healthcare professional to evaluate your symptoms. Keep track of any changes or new symptoms that develop.",
    };
  }
}

function predictionToResponse(p: typeof predictionsTable.$inferSelect) {
  return {
    id: p.id,
    userId: p.userId ?? null,
    symptoms: p.symptoms,
    duration: p.duration,
    severity: p.severity,
    possibleConditions: p.possibleConditions as Condition[],
    recommendation: p.recommendation,
    urgencyLevel: p.urgencyLevel,
    createdAt: (p.createdAt as Date).toISOString(),
  };
}

router.post("/symptoms/analyze", aiRateLimiter, async (req, res): Promise<void> => {
  const parsed = AnalyzeSymptomsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { symptoms, duration, severity, additionalNotes, age, gender } = parsed.data;
  const userId = getUserIdFromRequest(req);

  const analysis = await analyzeWithAI(symptoms, duration, severity, additionalNotes, age, gender);

  const [prediction] = await db.insert(predictionsTable).values({
    userId: userId ?? null,
    symptoms,
    duration,
    severity,
    possibleConditions: analysis.conditions,
    recommendation: analysis.recommendation,
    urgencyLevel: analysis.urgencyLevel,
  }).returning();

  res.json(predictionToResponse(prediction));
});

router.get("/symptoms/history", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const predictions = await db.select().from(predictionsTable)
    .where(eq(predictionsTable.userId, userId))
    .orderBy(predictionsTable.createdAt);

  res.json(predictions.map(predictionToResponse));
});

router.get("/symptoms/history/:id", async (req, res): Promise<void> => {
  const params = GetPredictionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [prediction] = await db.select().from(predictionsTable)
    .where(eq(predictionsTable.id, params.data.id))
    .limit(1);

  if (!prediction) {
    res.status(404).json({ error: "Prediction not found" });
    return;
  }

  res.json(predictionToResponse(prediction));
});

export default router;
