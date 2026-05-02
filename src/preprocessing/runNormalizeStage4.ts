import fs from "fs";
import path from "path";
import { normalizeLog } from "./normalize";

const inputPath = path.resolve(process.cwd(), "logs", "ai_raw.jsonl");
const outputPath = path.resolve(
  process.cwd(),
  "results",
  "ai_analysis_normalized.json",
);

function readJsonl(filePath: string) {
  if (!fs.existsSync(filePath)) {
    console.log("⚠️ File not found:", filePath);
    return [];
  }

  const content = fs.readFileSync(filePath, "utf-8");
  if (!content.trim()) return [];

  return content
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line));
}

const rawLogs = readJsonl(inputPath);
const normalized = rawLogs.map(normalizeLog);

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(normalized, null, 2), "utf-8");

console.log("✅ Normalized stage 4 logs:", normalized.length);
