import type { SearxngResult } from "./searxng";
import type { SearchRequest } from "./queries";

export type OpportunityStatus = "open" | "unclear" | "closed";

export type Opportunity = {
  company: string;
  programName: string;
  trainingType: string;
  major: string;
  city: string;
  startDate: string;
  endDate: string;
  applicationDeadline: string;
  requirements: string;
  sourceUrl: string;
  sourceName: string;
  status: OpportunityStatus;
  relevance: "high" | "medium" | "low";
  whyRecommended: string;
};

const NOT_MENTIONED = "غير مذكور في المصدر";

// Google Gemini's free tier (via Google AI Studio) never expires and never
// requires a credit card, unlike Anthropic/OpenAI's expiring trial credits.
// That's why this project analyzes results with Gemini instead of paying
// for API usage. Get a free key at https://aistudio.google.com/apikey
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

async function callGemini(system: string, userText: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY غير مضبوط. أنشئ مفتاحًا مجانيًا من aistudio.google.com."
    );
  }

  const res = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: userText }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 4000,
        responseMimeType: "application/json",
      },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Gemini API error ${res.status}: ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  const text: string | undefined =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini لم يُرجع أي نص.");
  return text;
}

const SYSTEM_PROMPT = `أنت محرك تحليل نتائج بحث لمنصة "مَعين" التي تساعد طلاب الجامعات السعودية على إيجاد فرص تدريب تعاوني وصيفي حقيقية داخل السعودية.

قواعد صارمة يجب اتباعها دائمًا:
1. لا تخترع أي معلومة إطلاقًا. لا اسم شركة، لا تاريخ، لا رابط، لا راتب، لا متطلبات. إذا لم تكن المعلومة مذكورة بوضوح في النص المصدر، استخدم القيمة "${NOT_MENTIONED}" بالضبط لذلك الحقل.
2. استخرج فقط الفرص التي تبدو إعلانات حقيقية لتدريب تعاوني أو صيفي (أو وظيفة تدريب) داخل السعودية أو موجهة لطلاب سعوديين. تجاهل تمامًا أي نتيجة غير متعلقة (مقالات عامة، تعريف بالتخصص، أخبار غير مرتبطة، نتائج من دول أخرى لا علاقة لها بالسعودية).
3. أعطِ الأولوية للشركات السعودية والجهات الحكومية السعودية والجامعات السعودية وبرامج التدريب الرسمية ولينكدإن عند وجود إعلان واضح.
4. حدد status بدقة:
   - "open" فقط إذا كان هناك دليل واضح في النص أن التقديم متاح الآن (مثل "التقديم مفتوح"، رابط تقديم فعّال، تاريخ انتهاء مستقبلي واضح).
   - "closed" إذا كان هناك دليل أن التقديم انتهى أو الإعلان قديم جدًا.
   - "unclear" في كل الحالات الأخرى. لا تخمن أبدًا وضع "open" بدون دليل.
5. رابط sourceUrl يجب أن يكون الرابط الأصلي كما ورد بالضبط، دون تعديل.
6. رتب أفضل النتائج أولاً حسب: تطابق التخصص، تطابق نوع التدريب، وضوح كون الفرصة حقيقية ومفتوحة، الموقع الجغرافي، حداثة الإعلان، وضوح موعد التقديم، وجود رابط رسمي.
7. حدد relevance ("high" | "medium" | "low") ووضّح whyRecommended بجملة قصيرة تشرح سبب الترشيح بناءً على تخصص الطالب ونوع التدريب فقط.
8. أعد فقط مصفوفة JSON صالحة دون أي نص إضافي قبلها أو بعدها، ودون Markdown fences.`;

function buildUserPrompt(
  req: SearchRequest,
  results: SearxngResult[]
): string {
  const trimmed = results.slice(0, 40).map((r, i) => ({
    index: i,
    title: r.title,
    url: r.url,
    snippet: r.content?.slice(0, 600) ?? "",
  }));

  return JSON.stringify({
    student: {
      major: req.major,
      trainingType: req.trainingType,
      city: req.city ?? "all",
    },
    instructions:
      "حلل نتائج البحث التالية وأعد مصفوفة JSON فقط من الفرص الحقيقية المطابقة، بالحقول: company, programName, trainingType, major, city, startDate, endDate, applicationDeadline, requirements, sourceUrl, sourceName, status, relevance, whyRecommended. لا تُعِد أي نتيجة غير مرتبطة بتدريب حقيقي في السعودية.",
    searchResults: trimmed,
  });
}

function extractJsonArray(text: string): unknown[] {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "");
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1) return [];
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function coerceOpportunity(raw: Record<string, unknown>): Opportunity | null {
  const str = (v: unknown) =>
    typeof v === "string" && v.trim() ? v.trim() : NOT_MENTIONED;
  const sourceUrl = typeof raw.sourceUrl === "string" ? raw.sourceUrl : "";
  if (!sourceUrl) return null; // never show an opportunity without a real source link

  const status: OpportunityStatus = ["open", "closed", "unclear"].includes(
    String(raw.status)
  )
    ? (raw.status as OpportunityStatus)
    : "unclear";

  const relevance: Opportunity["relevance"] = ["high", "medium", "low"].includes(
    String(raw.relevance)
  )
    ? (raw.relevance as Opportunity["relevance"])
    : "medium";

  return {
    company: str(raw.company),
    programName: str(raw.programName),
    trainingType: str(raw.trainingType),
    major: str(raw.major),
    city: str(raw.city),
    startDate: str(raw.startDate),
    endDate: str(raw.endDate),
    applicationDeadline: str(raw.applicationDeadline),
    requirements: str(raw.requirements),
    sourceUrl,
    sourceName: str(raw.sourceName),
    status,
    relevance,
    whyRecommended: str(raw.whyRecommended),
  };
}

/** Sends raw SearXNG results to Claude for extraction, verification and ranking. */
export async function analyzeAndRankResults(
  req: SearchRequest,
  results: SearxngResult[]
): Promise<Opportunity[]> {
  if (results.length === 0) return [];

  const text = await callGemini(SYSTEM_PROMPT, buildUserPrompt(req, results));
  const rawArray = extractJsonArray(text);
  const opportunities = rawArray
    .map((item) =>
      typeof item === "object" && item !== null
        ? coerceOpportunity(item as Record<string, unknown>)
        : null
    )
    .filter((o): o is Opportunity => o !== null);

  // Only trust source URLs that actually came back from SearXNG, to make
  // fabricated links structurally impossible even if the model slips.
  const knownUrls = new Set(results.map((r) => r.url));
  return opportunities.filter((o) => knownUrls.has(o.sourceUrl));
}
