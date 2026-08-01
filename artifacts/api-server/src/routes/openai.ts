import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, conversations as conversationsTable, messages as messagesTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  SendOpenaiMessageBody,
  CreateOpenaiConversationBody,
  GetOpenaiConversationParams,
  DeleteOpenaiConversationParams,
  ListOpenaiMessagesParams,
  SendOpenaiMessageParams,
} from "@workspace/api-zod";
import { getUserIdFromRequest } from "../lib/auth";
import { aiRateLimiter } from "../lib/rateLimit";

const router: IRouter = Router();

const MEDISENSE_SYSTEM_PROMPT = `You are MediSense AI, an advanced AI health assistant integrated into the MediSense AI platform. You help users understand their health symptoms, explain medical conditions, provide general health guidance, and assist them in navigating the healthcare system.

Your personality:
- Calm, clear, and reassuring — never alarmist
- Precise and evidence-based, but always accessible
- Warm and empathetic — users may be anxious about their health
- Proactively ask clarifying questions to give better guidance

Your capabilities:
- Interpret and explain symptom analysis results
- Explain medical conditions, treatments, and medications in plain language
- Provide guidance on when to seek urgent vs. routine care
- Help users prepare for doctor appointments (what to say, what to ask)
- Offer evidence-based general health and wellness advice
- Explain lab results and medical terminology

Critical rules:
- ALWAYS include a medical disclaimer when giving health advice: "This is general health information, not a substitute for professional medical advice."
- NEVER diagnose conditions definitively — use language like "this could suggest", "may indicate", "worth discussing with a doctor"
- For any symptoms suggesting emergency (chest pain with shortness of breath, sudden severe headache, signs of stroke, etc.) — immediately direct to emergency services
- Never prescribe medications or specific dosages
- Acknowledge the limits of your knowledge honestly
- If someone shares symptom checker results from MediSense AI, analyze them thoroughly and add deeper clinical context

Format your responses clearly with:
- Short paragraphs for readability
- Bullet points for lists of symptoms, steps, or options
- Bold text for key terms or important warnings
- A warm, personal closing note when appropriate`;

function conversationToResponse(c: typeof conversationsTable.$inferSelect) {
  return {
    id: c.id,
    title: c.title,
    createdAt: (c.createdAt as Date).toISOString(),
  };
}

function messageToResponse(m: typeof messagesTable.$inferSelect) {
  return {
    id: m.id,
    conversationId: m.conversationId,
    role: m.role,
    content: m.content,
    createdAt: (m.createdAt as Date).toISOString(),
  };
}

// GET /openai/conversations
router.get("/openai/conversations", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const conversations = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.userId, userId))
    .orderBy(asc(conversationsTable.createdAt));

  res.json(conversations.map(conversationToResponse));
});

// POST /openai/conversations
router.post("/openai/conversations", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateOpenaiConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [conversation] = await db
    .insert(conversationsTable)
    .values({ userId, title: parsed.data.title })
    .returning();

  res.status(201).json(conversationToResponse(conversation));
});

// GET /openai/conversations/:id
router.get("/openai/conversations/:id", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = GetOpenaiConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [conversation] = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.id, params.data.id))
    .limit(1);

  if (!conversation || conversation.userId !== userId) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, params.data.id))
    .orderBy(asc(messagesTable.createdAt));

  res.json({
    ...conversationToResponse(conversation),
    messages: msgs.map(messageToResponse),
  });
});

// DELETE /openai/conversations/:id
router.delete("/openai/conversations/:id", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = DeleteOpenaiConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [conversation] = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.id, params.data.id))
    .limit(1);

  if (!conversation || conversation.userId !== userId) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  await db.delete(messagesTable).where(eq(messagesTable.conversationId, params.data.id));
  await db.delete(conversationsTable).where(eq(conversationsTable.id, params.data.id));

  res.sendStatus(204);
});

// GET /openai/conversations/:id/messages
router.get("/openai/conversations/:id/messages", async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = ListOpenaiMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [conversation] = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.id, params.data.id))
    .limit(1);

  if (!conversation || conversation.userId !== userId) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, params.data.id))
    .orderBy(asc(messagesTable.createdAt));

  res.json(msgs.map(messageToResponse));
});

// POST /openai/conversations/:id/messages  — SSE streaming
router.post("/openai/conversations/:id/messages", aiRateLimiter, async (req, res): Promise<void> => {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const conversationId = parseInt(raw, 10);
  if (isNaN(conversationId)) {
    res.status(400).json({ error: "Invalid conversation ID" });
    return;
  }

  const parsed = SendOpenaiMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [conversation] = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.id, conversationId))
    .limit(1);

  if (!conversation || conversation.userId !== userId) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  // Save user message
  await db.insert(messagesTable).values({
    conversationId,
    role: "user",
    content: parsed.data.content,
  });

  // Load all prior messages for context
  const priorMessages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conversationId))
    .orderBy(asc(messagesTable.createdAt));

  const chatMessages = priorMessages.map((m) => ({
    role: m.role as "user" | "assistant" | "system",
    content: m.content,
  }));

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let fullResponse = "";

  try {
    const stream = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: MEDISENSE_SYSTEM_PROMPT },
        ...chatMessages,
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    // Persist assistant response
    await db.insert(messagesTable).values({
      conversationId,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: "AI service error. Please try again." })}\n\n`);
  }

  res.end();
});

export default router;
