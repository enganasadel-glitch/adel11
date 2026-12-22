/**
 * Real AI incident assessment (server-side). Uses the project's OpenAI key.
 * Output stays PRELIMINARY decision support; on any failure the caller keeps the rule-based result.
 */
import { createServerFn } from "@tanstack/react-start";
import { CATEGORIES, categoryById, type CategoryId, type Severity, type Specialization, SPECIALIZATIONS } from "./data";
import { PROTOCOLS, type Assessment } from "./ai";

const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
const SPEC_IDS = Object.keys(SPECIALIZATIONS) as Specialization[];
const MODEL = "gpt-5.4-mini";

export interface AiAssessInput {
  description: string;
  selectedCategory?: CategoryId | null;
  danger?: boolean | null;
}

export type AiAssessResult = { ok: true; assessment: Assessment } | { ok: false; reason: "no_key" | "quota" | "failed" };

const SYSTEM = `You are the triage-support engine of FIRST RESPONSE 911, a prototype national emergency platform in Jordan.
Classify the citizen's emergency description (Arabic, English or French; may be dialect or voice transcript).
Rules:
- You give PRELIMINARY decision support only. Never diagnose, never prescribe treatment, never suggest cancelling official dispatch.
- severity: "red" = life-threatening/critical, "orange" = urgent but not immediately life-threatening, "green" = low priority.
- When in doubt between two severities, choose the higher one. If the reporter says there is immediate danger, use "red".
- categories: 1-3 best matches from the allowed ids with confidence 0..1, best first.
- redFlags: short phrases (in the reporter's language) quoted or paraphrased from the description that indicate danger. Empty if none.
- specializations: 1-4 allowed responder specializations best suited to help.
- summary: one or two neutral sentences in Arabic, English and French describing the preliminary assessment.
Category ids: ${CATEGORIES.map((c) => `${c.id} (${c.label.en})`).join(", ")}.
Specialization ids: ${SPEC_IDS.map((s) => `${s} (${SPECIALIZATIONS[s].en})`).join(", ")}.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["categories", "severity", "redFlags", "specializations", "summary"],
  properties: {
    categories: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "confidence"],
        properties: { id: { type: "string", enum: CATEGORY_IDS }, confidence: { type: "number" } },
      },
    },
    severity: { type: "string", enum: ["red", "orange", "green"] },
    redFlags: { type: "array", items: { type: "string" } },
    specializations: { type: "array", items: { type: "string", enum: SPEC_IDS } },
    summary: {
      type: "object",
      additionalProperties: false,
      required: ["ar", "en", "fr"],
      properties: { ar: { type: "string" }, en: { type: "string" }, fr: { type: "string" } },
    },
  },
} as const;

interface RawAssessment {
  categories: { id: CategoryId; confidence: number }[];
  severity: Severity;
  redFlags: string[];
  specializations: Specialization[];
  summary: { ar: string; en: string; fr: string };
}

export const assessWithAI = createServerFn({ method: "POST" })
  .inputValidator((input: AiAssessInput) => {
    const description = String(input?.description ?? "").slice(0, 1500).trim();
    const selectedCategory = input?.selectedCategory && CATEGORY_IDS.includes(input.selectedCategory) ? input.selectedCategory : null;
    const danger = typeof input?.danger === "boolean" ? input.danger : null;
    return { description, selectedCategory, danger };
  })
  .handler(async ({ data }): Promise<AiAssessResult> => {
    const key = process.env["OPENAI_API_KEY"];
    if (!key) return { ok: false, reason: "no_key" };
    const user = [
      `Description: ${data.description || "(no description)"}`,
      `Category chosen by reporter: ${data.selectedCategory ? categoryById(data.selectedCategory).label.en : "none"}`,
      `Reporter says immediate danger: ${data.danger === true ? "yes" : data.danger === false ? "no" : "not sure"}`,
    ].join("\n");
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: MODEL,
          reasoning_effort: "low",
          messages: [
            { role: "system", content: SYSTEM },
            { role: "user", content: user },
          ],
          response_format: { type: "json_schema", json_schema: { name: "assessment", strict: true, schema: SCHEMA } },
        }),
      });
      if (!res.ok) {
        console.error("OpenAI assessment failed", res.status, (await res.text()).slice(0, 300));
        return { ok: false, reason: res.status === 429 ? "quota" : "failed" };
      }
      const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const raw = JSON.parse(json.choices?.[0]?.message?.content ?? "{}") as RawAssessment;
      const categories = (raw.categories ?? [])
        .filter((c) => CATEGORY_IDS.includes(c.id))
        .slice(0, 3)
        .map((c) => ({ id: c.id, confidence: Math.max(0, Math.min(0.99, Number(c.confidence) || 0)), matched: [] as string[] }));
      if (!categories.length) categories.push({ id: data.selectedCategory ?? "other", confidence: 0.4, matched: [] });
      // Safety: a reporter-declared danger is never downgraded.
      const severity: Severity = data.danger === true ? "red" : raw.severity;
      const specializations = (raw.specializations ?? []).filter((s) => SPEC_IDS.includes(s)).slice(0, 4);
      return {
        ok: true,
        assessment: {
          categories,
          severity,
          redFlags: (raw.redFlags ?? []).slice(0, 6).map((s) => String(s).slice(0, 80)),
          specializations: specializations.length ? specializations : categoryById(categories[0]!.id).scope.slice(0, 3),
          summary: raw.summary,
          protocols: PROTOCOLS,
          preliminary: true,
          source: "ai",
        },
      };
    } catch (e) {
      console.error("OpenAI assessment error", e);
      return { ok: false, reason: "failed" };
    }
  });
