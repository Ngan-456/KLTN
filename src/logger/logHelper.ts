import fs from "fs";
import path from "path";

const LOG_PATH = path.join(process.cwd(), "logs/raw_logs.jsonl");

export function writeLog(log: any) {
  const logLine = JSON.stringify(log) + "\n";
  fs.appendFileSync(LOG_PATH, logLine);
}

export function createErrorLog(error: any, context: any = {}) {
  return {
    id: Date.now(),
    text: error.message,
    error_type: detectErrorType(error.message),
    action: context.action || null,
    selector: context.selector || null,
    url: context.url || null,
    time: new Date().toISOString(),
  };
}

function detectErrorType(msg: string) {
  if (msg.includes("Timeout")) return "timeout";
  if (msg.includes("locator")) return "selector_error";
  if (msg.includes("expect")) return "assertion_failed";
  return "unknown";
}
