import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { consumeRateLimit, writeAudit } from "@/lib/server/security";

export const runtime = "nodejs";

const schema = z.object({
  consentToProvider: z.literal(true),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) })).min(1).max(12),
}).superRefine((input, context) => {
  if (input.messages[input.messages.length - 1]?.role !== "user") context.addIssue({ code: "custom", message: "Send a new message to continue." });
  const total = input.messages.reduce((sum, item) => sum + item.content.length, 0);
  if (total > 8000) context.addIssue({ code: "custom", message: "Please start a new conversation; this one has reached its length limit." });
});

const instructions = `You are a general health information assistant for a clinic website. You are not a clinician and must not diagnose, prescribe, change medication doses, or claim certainty. Give concise, plain-language educational information and encourage the person to contact a qualified healthcare professional for personal assessment. If the person describes a possible emergency (such as severe difficulty breathing, chest pain, stroke signs, uncontrolled bleeding, loss of consciousness, or immediate risk of self-harm), tell them to contact their local emergency service or go to emergency care now. Do not request identifying details. Do not use external tools. State uncertainty clearly.`;

export async function GET() {
  try {
    const user = await requireRole(["patient"]);
    if (!user) return json({ status: "error", message: "Sign in to use the health information assistant." }, 401);
    const provider = process.env.GEMINI_API_KEY ? "Gemini" : process.env.OPENAI_API_KEY ? "OpenAI" : null;
    return json({ status: "success", data: { configured: Boolean(provider), provider } });
  } catch (error) { return errorResponse(error); }
}

export async function POST(request) {
  try {
    const user = await requireRole(["patient"]);
    if (!user) return json({ status: "error", message: "Sign in to use the health information assistant." }, 401);
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: parsed.error.issues[0]?.message || "Review your message and sharing consent." }, 400);
    const provider = process.env.GEMINI_API_KEY ? "Gemini" : process.env.OPENAI_API_KEY ? "OpenAI" : null;
    const apiKey = provider === "Gemini" ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY;
    if (!apiKey) return json({ status: "error", message: "The assistant is not configured yet. Add GEMINI_API_KEY or OPENAI_API_KEY to the server environment; the rest of the clinic app remains available." }, 503);

    const db = await getDb();
    if (!await consumeRateLimit(db, "ai-assistant", String(user._id), 20, 60 * 60 * 1000)) return json({ status: "error", message: "You have reached the assistant's hourly request limit. Please try again later." }, 429);
    await db.collection("consentEvents").insertOne({ userId: user._id, purpose: `health-assistant-message-shared-with-${provider.toLowerCase()}`, granted: true, version: "v1", createdAt: new Date() });
    await writeAudit(db, user, "ai.assistant.requested", "aiAssistant");

    let upstream;
    try {
      const requestOptions = provider === "Gemini" ? {
        method: "POST",
        headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instructions }] },
          contents: parsed.data.messages.map(({ role, content }) => ({ role: role === "assistant" ? "model" : "user", parts: [{ text: content }] })),
          generationConfig: { maxOutputTokens: 500 },
        }),
      } : {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
          instructions,
          input: parsed.data.messages.map(({ role, content }) => ({ role, content })),
          max_output_tokens: 500,
          store: false,
        }),
      };
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const url = provider === "Gemini"
        ? `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
        : "https://api.openai.com/v1/responses";
      upstream = await fetch(url, {
        ...requestOptions,
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      return json({ status: "error", message: "The assistant could not reach its AI provider. Please try again shortly." }, 502);
    }
    if (!upstream.ok) return json({ status: "error", message: upstream.status === 429 ? "The assistant provider is busy or its usage limit has been reached. Please try again later." : "The assistant provider could not complete this request. Check the server key and model configuration, then try again." }, 502);
    const response = await upstream.json();
    const answer = provider === "Gemini"
      ? response.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("")
      : response.output_text || response.output?.flatMap((item) => item.content || []).find((item) => item.type === "output_text")?.text;
    if (typeof answer !== "string" || !answer.trim()) return json({ status: "error", message: "The assistant returned an empty reply. Please try again." }, 502);
    return json({ status: "success", data: { answer: answer.trim(), provider } });
  } catch (error) { return errorResponse(error); }
}
