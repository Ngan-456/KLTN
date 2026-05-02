import fs from "fs";
import path from "path";

export default async function globalSetup() {
  const aiRawPath = path.resolve(__dirname, "..", "logs", "ai_raw.jsonl");
  fs.writeFileSync(aiRawPath, "", "utf-8");
  return;
}
