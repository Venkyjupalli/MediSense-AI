import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { aiRateLimiter } from "../lib/rateLimit";

const router = Router();

router.get("/health-tips", aiRateLimiter, async (req, res) => {
  try {
    const category =
      (req.query.category as string) || "General Health";

    const completion = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "You are a healthcare educator. Generate practical wellness articles in JSON only.",
        },
        {
          role: "user",
          content: `
Generate exactly 6 health tips.

Category: ${category}

Return ONLY valid JSON.

Example:

[
 {
   "id":1,
   "title":"Drink More Water",
   "content":"Drink at least 2–3 liters of water every day to maintain hydration and support body functions.",
   "category":"Nutrition",
   "readTime":3,
   "imageUrl":""
 }
]
`,
        },
      ],
      temperature: 0.7,
    });

    const text = completion.choices[0].message.content ?? "[]";

    const json = JSON.parse(text);

    res.json(json);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Unable to generate health tips.",
    });
  }
});

export default router;