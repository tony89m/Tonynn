import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const LANG_NAMES: Record<string, string> = {
  fr: "French",
  es: "Spanish",
  de: "German",
  en: "English",
};

// ---------------------------------------------------------------------------
// Simple in-memory rate limiter — prevents cost abuse of the paid AI endpoint.
// Max 10 translation requests per IP per minute.
// ---------------------------------------------------------------------------
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT    = 10;   // max requests
const RATE_WINDOW   = 60_000; // ms (1 minute)

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return false;
  }
  if (entry.count >= RATE_LIMIT) return true;
  entry.count++;
  return false;
}

// Clean up stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of rateLimitMap) {
    if (now > val.resetAt) rateLimitMap.delete(key);
  }
}, 300_000);

// Shape of a single translatable text item
interface TextItem { id: string; name: string; description?: string; }
interface LabelItem { id: string; label: string; }

interface TranslateRequestBody {
  language: string;
  content: {
    menuItems:        TextItem[];
    bevCategories:    TextItem[];
    bevItems:         TextItem[];
    wineCategories:   TextItem[];
    wineItems:        TextItem[];
    homeButtons:      LabelItem[];
    coverRules:       string[];
    coverExplanation: string;
  };
}

// POST /api/translate
router.post("/translate", async (req, res) => {
  // Rate limit by IP
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ?? req.socket.remoteAddress ?? "unknown";
  if (isRateLimited(ip)) {
    res.status(429).json({ error: "Too many requests. Please wait a moment." });
    return;
  }

  const { language, content } = req.body as TranslateRequestBody;

  if (!language || !LANG_NAMES[language]) {
    res.status(400).json({ error: "Invalid language" });
    return;
  }

  const langName = LANG_NAMES[language];

  // Only send non-empty items to save tokens
  const payload = {
    menuItems:        (content.menuItems      ?? []).filter(i => i.name),
    bevCategories:    (content.bevCategories  ?? []).filter(i => i.name),
    bevItems:         (content.bevItems       ?? []).filter(i => i.name),
    wineCategories:   (content.wineCategories ?? []).filter(i => i.name),
    wineItems:        (content.wineItems      ?? []).filter(i => i.name),
    homeButtons:      (content.homeButtons    ?? []).filter(i => i.label),
    coverRules:       content.coverRules       ?? [],
    coverExplanation: content.coverExplanation ?? "",
  };

  const systemPrompt =
    `You are a professional restaurant menu translator specialising in Italian cuisine. ` +
    `Translate the given JSON content from Italian to ${langName}. ` +
    `Preserve culinary terms where appropriate (e.g. "carpaccio", "risotto"). ` +
    `Return ONLY valid JSON — no markdown, no commentary.`;

  const userPrompt =
    `Translate the following restaurant menu content to ${langName}.\n` +
    `Rules:\n` +
    `- Translate "name" and "description" fields in item arrays.\n` +
    `- Translate "label" fields for homeButtons.\n` +
    `- Translate each string in "coverRules" (keep same array length and order).\n` +
    `- Translate the "coverExplanation" string.\n` +
    `- Keep every "id" exactly as-is.\n` +
    `- Empty strings stay empty strings.\n` +
    `- Return an object with the SAME keys as the input.\n\n` +
    `Input:\n${JSON.stringify(payload)}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user",   content: userPrompt },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    // Strip potential markdown fences
    const json = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(json) as typeof payload;

    const toMap = (arr: TextItem[]) =>
      Object.fromEntries(arr.map(i => [i.id, { name: i.name, description: i.description ?? "" }]));
    const toNameMap = (arr: TextItem[]) =>
      Object.fromEntries(arr.map(i => [i.id, i.name]));
    const toLabelMap = (arr: LabelItem[]) =>
      Object.fromEntries(arr.map(i => [i.id, i.label]));

    const parsedFull = parsed as typeof payload & {
      coverRules: string[];
      coverExplanation: string;
    };

    res.json({
      menuItems:        toMap(parsed.menuItems        ?? []),
      bevCategories:    toNameMap(parsed.bevCategories    ?? []),
      bevItems:         toMap(parsed.bevItems         ?? []),
      wineCategories:   toNameMap(parsed.wineCategories   ?? []),
      wineItems:        toMap(parsed.wineItems        ?? []),
      homeButtons:      toLabelMap(parsed.homeButtons ?? []),
      coverRules:       Array.isArray(parsedFull.coverRules) ? parsedFull.coverRules : [],
      coverExplanation: typeof parsedFull.coverExplanation === "string" ? parsedFull.coverExplanation : "",
    });
  } catch (err) {
    console.error("Translation error:", err);
    res.status(500).json({ error: "Translation failed" });
  }
});

export default router;
