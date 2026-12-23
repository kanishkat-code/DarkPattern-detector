/**
 * Dark-pattern analysis: types, the box-position rule, and the API call.
 *
 * To connect a real backend, set VITE_ANALYZE_API_URL (for example
 * "https://api.example.com"). The app then sends
 *   POST {VITE_ANALYZE_API_URL}/analyze   with FormData field "file"
 * and expects JSON shaped like AnalysisResult. With no URL set, uploads
 * return placeholder results so the screens can be tried out.
 */
import { DEMO_UPLOAD_RESULT } from "./sample-data";

/** [ymin, xmin, ymax, xmax], each on a 0-1000 scale relative to the image. */
export type Box2D = [number, number, number, number];

export type DarkPattern = {
  type: string;
  element_text: string;
  explanation: string;
  how_to_avoid: string;
  box_2d: Box2D;
};

export type AnalysisResult = {
  currency: string;
  /** Overall risk label from the backend, e.g. "High". Empty when not sent. */
  risk_score: string;
  advertised_price: number;
  true_total_price: number;
  hidden_extra_cost: number;
  summary: string;
  patterns_found: DarkPattern[];
};

export type AnalysisOutcome = {
  result: AnalysisResult;
  /** True when no backend is connected and the result is placeholder data. */
  placeholder: boolean;
};

export const ANALYZE_API_BASE_URL: string = (
  (import.meta.env["VITE_ANALYZE_API_URL"] as string | undefined) ?? ""
).replace(/\/+$/, "");

export const ANALYZE_ENDPOINT = `${ANALYZE_API_BASE_URL}/analyze`;
export const ANALYZE_FILE_FIELD = "file";
export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg"];

const MOCK_DELAY_MS = 1600;

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Position of a box over the screenshot, as CSS percentages. */
export function boxToStyle(box: Box2D) {
  const [ymin, xmin, ymax, xmax] = box;
  return {
    top: `${ymin / 10}%`,
    left: `${xmin / 10}%`,
    width: `${(xmax - xmin) / 10}%`,
    height: `${(ymax - ymin) / 10}%`,
  };
}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};

const asNumber = (value: unknown): number | null => {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

const CURRENCY_SYMBOLS: Record<string, string> = { "₹": "INR", $: "USD", "€": "EUR", "£": "GBP", "¥": "JPY" };

/** Reads a price sent as a number or as text such as "₹177.09". */
const asMoney = (value: unknown): number | null => {
  if (typeof value !== "string") return asNumber(value);
  const cleaned = value.replace(/[^0-9.-]/g, "");
  return cleaned === "" ? null : asNumber(cleaned);
};

/** Currency code implied by a price's symbol, e.g. "₹80" -> "INR". */
const currencyOf = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  for (const [symbol, code] of Object.entries(CURRENCY_SYMBOLS)) {
    if (value.includes(symbol)) return code;
  }
  return null;
};

const asString = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;

const clamp = (n: number) => Math.min(1000, Math.max(0, n));

function asBox(value: unknown): Box2D | null {
  if (!Array.isArray(value) || value.length !== 4) return null;
  const nums = value.map(asNumber);
  const [ymin, xmin, ymax, xmax] = nums;
  if (ymin == null || xmin == null || ymax == null || xmax == null) return null;
  return [clamp(ymin), clamp(xmin), clamp(ymax), clamp(xmax)];
}

/** Turns whatever the backend sent into a safe AnalysisResult. */
export function normalizeResult(raw: unknown): AnalysisResult {
  const data = asRecord(raw);
  const advertised = asMoney(data["advertised_price"]) ?? 0;
  const total = asMoney(data["true_total_price"]) ?? advertised;
  const hidden = asMoney(data["hidden_extra_cost"]) ?? Math.max(0, total - advertised);
  const rawPatterns = Array.isArray(data["patterns_found"]) ? data["patterns_found"] : [];

  const patterns: DarkPattern[] = [];
  for (const item of rawPatterns) {
    const p = asRecord(item);
    const box = asBox(p["box_2d"]);
    if (!box) continue;
    patterns.push({
      type: asString(p["type"], "Dark Pattern"),
      element_text: asString(p["element_text"]),
      explanation: asString(p["explanation"]),
      how_to_avoid: asString(p["how_to_avoid"]),
      box_2d: box,
    });
  }

  return {
    currency:
      asString(data["currency"]) ||
      currencyOf(data["true_total_price"]) ||
      currencyOf(data["advertised_price"]) ||
      "USD",
    risk_score: asString(data["risk_score"]),
    advertised_price: advertised,
    true_total_price: total,
    hidden_extra_cost: Math.round(hidden * 100) / 100,
    summary: asString(data["summary"]),
    patterns_found: patterns,
  };
}

/** Sends the screenshot for analysis, or returns placeholder data when no backend is set. */
export async function analyzeScreenshot(file: File): Promise<AnalysisOutcome> {
  if (!ANALYZE_API_BASE_URL) {
    await wait(MOCK_DELAY_MS);
    return { result: normalizeResult(DEMO_UPLOAD_RESULT), placeholder: true };
  }

  const body = new FormData();
  body.append(ANALYZE_FILE_FIELD, file);

  const response = await fetch(ANALYZE_ENDPOINT, { method: "POST", body });
  if (!response.ok) {
    throw new Error(`Analysis failed with status ${response.status}`);
  }
  return { result: normalizeResult(await response.json()), placeholder: false };
}

/** Returns a built-in sample result after a short pause. */
export async function analyzeSample(result: unknown): Promise<AnalysisOutcome> {
  await wait(MOCK_DELAY_MS);
  return { result: normalizeResult(result), placeholder: false };
}

export function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
