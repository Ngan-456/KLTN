import { normalizeLabel } from "./labelNormalize";

export type RawLog = {
  id: number;
  text: string;
  error_type: string;
  url: string;
  time: string;
  status: string;
};

export type NormalizedLog = {
  id: number;
  clean_text: string;
  error_type: string; // root cause
  symptom: string; // timeout / fail
  url: string;
  status: string;
  timestamp: string;
};
function cleanText(text: string): string {
  return text
    .replace(/\u001b\[[0-9;]*m/g, "")
    .replace(/\n/g, " ")
    .toLowerCase()
    .replace(/call log:.*/g, "")
    .replace(/timeout \d+ms/g, "timeout_ms")
    .replace(/locator resolved.*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function normalizeStatus(status: string, cleanText: string): string {
  const s = status.toLowerCase();
  const t = cleanText.toLowerCase();

  if (s.includes("fail") || s.includes("timeout") || t.includes("exceeded")) {
    return "error";
  }
  return "ok";
}
function extractSymptom(cleanText: string): string {
  const t = cleanText.toLowerCase();

  if (t.includes("test timeout")) return "timeout";
  if (t.includes("timeouterror")) return "timeout";

  if (t.includes("failed") || t.includes("error")) return "fail";

  return "other";
}

export function normalizeLog(log: RawLog): NormalizedLog {
  const cleaned = cleanText(log.text);

  return {
    id: log.id,
    clean_text: cleaned,
    error_type: normalizeLabel(log.error_type, cleaned), // root cause
    symptom: extractSymptom(cleaned), // ✅ FIX
    url: log.url,
    status: normalizeStatus(log.status, cleaned),
    timestamp: log.time,
  };
}
