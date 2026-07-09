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
const RATE_LIMIT    = 10;
const RATE_WINDOW   = 60_000;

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

setInterval(() => {
  const now = Date.now();
  for (const [key, val] of rateLimitMap) {
    if (now > val.resetAt) rateLimitMap.delete(key);
  }
}, 300_000);

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface TextItem  { id: string; name: string; description?: string; }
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

// ---------------------------------------------------------------------------
// POST /api/translate
// ---------------------------------------------------------------------------
router.post("/translate", async (req, res) => {
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
    ?? req.socket.remoteAddress ?? "unknown";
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

  // ---------------------------------------------------------------------------
  // Prompt — high-quality restaurant translation
  // ---------------------------------------------------------------------------
  const systemPrompt = [
    `You are an expert professional translator for upscale Italian restaurants.`,
    `Your translations are used verbatim on printed menus and digital displays for guests.`,
    ``,
    `Translation principles:`,
    `- Translate from Italian to ${langName} with natural, elegant phrasing suited for fine dining.`,
    `- Preserve authentic Italian culinary terms that are widely understood internationally`,
    `  (e.g. risotto, carpaccio, bruschetta, prosciutto, burrata, pappardelle, tiramisù).`,
    `  Translate generic descriptions but keep the Italian dish name when it is the proper name.`,
    `- Preserve proper nouns: restaurant names, place names, wine producer names, grape varieties`,
    `  (e.g. Chianti Classico, Barolo, Brunello, DOC/DOCG labels, "Ristorante Floga").`,
    `- Maintain the tone of each text: poetic descriptions stay poetic, concise labels stay concise.`,
    `- Preserve capitalisation style (ALL CAPS labels stay ALL CAPS, title case stays title case).`,
    `- Preserve line breaks (\\n) in multi-line strings exactly as in the source.`,
    `- Do NOT add explanations, parenthetical notes, or any text not present in the Italian source.`,
    `- Return ONLY valid JSON — no markdown fences, no commentary, nothing else.`,
  ].join("\n");

  const userPrompt = [
    `Translate the following restaurant menu JSON from Italian to ${langName}.`,
    ``,
    `Output format rules:`,
    `- Return an object with EXACTLY the same top-level keys as the input.`,
    `- For arrays of objects: translate "name", "description", and "label" fields; keep "id" unchanged.`,
    `- For "coverRules" (string array): translate each element, preserve array length and order.`,
    `- For "coverExplanation" (string): translate the whole string.`,
    `- Empty strings ("") must remain empty strings.`,
    `- null values must remain null.`,
    ``,
    `Input JSON:`,
    JSON.stringify(payload, null, 2),
  ].join("\n");

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user",   content: userPrompt },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    // Strip potential markdown fences the model may emit despite instructions
    const json = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(json) as typeof payload & {
      coverRules: string[];
      coverExplanation: string;
    };

    const toItemMap = (arr: TextItem[]) =>
      Object.fromEntries(arr.map(i => [i.id, { name: i.name ?? "", description: i.description ?? "" }]));
    const toNameMap = (arr: TextItem[]) =>
      Object.fromEntries(arr.map(i => [i.id, i.name ?? ""]));
    const toLabelMap = (arr: LabelItem[]) =>
      Object.fromEntries(arr.map(i => [i.id, i.label ?? ""]));

    res.json({
      menuItems:        toItemMap(parsed.menuItems        ?? []),
      bevCategories:    toNameMap(parsed.bevCategories    ?? []),
      bevItems:         toItemMap(parsed.bevItems         ?? []),
      wineCategories:   toNameMap(parsed.wineCategories   ?? []),
      wineItems:        toItemMap(parsed.wineItems        ?? []),
      homeButtons:      toLabelMap(parsed.homeButtons     ?? []),
      coverRules:       Array.isArray(parsed.coverRules)
                          ? parsed.coverRules.map(r => (typeof r === "string" ? r : ""))
                          : [],
      coverExplanation: typeof parsed.coverExplanation === "string"
                          ? parsed.coverExplanation
                          : "",
    });
  } catch (err) {
    console.error("Translation error:", err);
    res.status(500).json({ error: "Translation failed" });
  }
});

export default router;
