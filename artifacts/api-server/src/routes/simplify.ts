import { Router } from "express";
import { GoogleGenAI } from "@google/genai";
import { SimplifyTextBody } from "@workspace/api-zod";

const router = Router();

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY must be set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODELS = ["gemini-2.5-flash", "gemini-2.5-flash", "gemini-2.5-pro"];

async function generateWithRetry(prompt: string, log: { error: (obj: object, msg: string) => void }): Promise<string> {
  const maxAttempts = 4;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const model = MODELS[Math.min(attempt, MODELS.length - 1)];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
        },
      });
      const raw = response.text;
      if (!raw) throw new Error("Empty response from Gemini");
      return raw;
    } catch (err: unknown) {
      const isRetryable =
        err instanceof Error &&
        (err.message.includes("503") ||
          err.message.includes("UNAVAILABLE") ||
          err.message.includes("overloaded") ||
          err.message.includes("high demand") ||
          err.message.includes("429") ||
          err.message.includes("RESOURCE_EXHAUSTED"));

      if (isRetryable && attempt < maxAttempts - 1) {
        const delay = 1000 * (attempt + 1);
        log.error({ err, attempt, delay }, "Gemini transient error, retrying");
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      throw err;
    }
  }
  throw new Error("All retry attempts exhausted");
}

router.post("/simplify", async (req, res) => {
  const parsed = SimplifyTextBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request: text is required and must be at least 10 characters." });
    return;
  }

  const { text } = parsed.data;

  const prompt = `You are a helpful study assistant. Given the following text, provide:
1. A concise 3-sentence summary suitable for a student.
2. Exactly 3 multiple-choice questions to test the reader's understanding of the text. Each question must have exactly 4 options labeled A, B, C, D. One option is correct.

Respond ONLY with valid JSON in this exact format (no markdown, no extra text):
{
  "summary": "<3-sentence summary here>",
  "questions": [
    {
      "question": "<question text>",
      "options": [
        { "label": "A", "text": "<option text>" },
        { "label": "B", "text": "<option text>" },
        { "label": "C", "text": "<option text>" },
        { "label": "D", "text": "<option text>" }
      ],
      "correctLabel": "<A, B, C, or D>"
    }
  ]
}

Text to analyze:
${text}`;

  try {
    const raw = await generateWithRetry(prompt, req.log);
    const result = JSON.parse(raw);

    if (!result.summary || !Array.isArray(result.questions)) {
      res.status(500).json({ error: "Unexpected response format from Gemini." });
      return;
    }

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Gemini API error");
    res.status(500).json({ error: "Failed to generate summary. Please try again." });
  }
});

export default router;
