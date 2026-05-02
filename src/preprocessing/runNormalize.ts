import fs from "fs";
import { normalizeLog } from "./normalize";

const inputPath = "./logs/raw.jsonl";
const outputPath = "./dataset/normalized_logs.json";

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

fs.writeFileSync(outputPath, JSON.stringify(normalized, null, 2));

console.log("✅ Normalized:", normalized.length);
