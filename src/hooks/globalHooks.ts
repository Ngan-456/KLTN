import { test as base } from "@playwright/test";
import fs from "fs";
import { execFile } from "child_process";
import path from "path";

export const test = base;

const analyzerPath = path.resolve(__dirname, "..", "ai", "ai_analyze.py");

function analyzeErrorText(text: string): Promise<string | null> {
  return new Promise((resolve) => {
    execFile(
      "python",
      [analyzerPath, "--text", text],
      { encoding: "utf-8" },
      (error, stdout, stderr) => {
        if (error) {
          console.warn("⚠️ AI analysis failed:", stderr || error.message);
          resolve(null);
          return;
        }
        resolve(stdout);
      },
    );
  });
}

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== "passed") {
    const error = testInfo.error;
    const errorText = error?.message || "Unknown error";

    const log = {
      id: Date.now(),
      text: errorText,
      error_type:
        testInfo.annotations.find((a) => a.type === "error_type")
          ?.description || "unknown",
      url: page.url(),
      time: new Date().toISOString(),
      status: testInfo.status,
    };

    fs.appendFileSync("logs/raw.jsonl", JSON.stringify(log) + "\n");
    fs.appendFileSync("logs/ai_raw.jsonl", JSON.stringify(log) + "\n");

    const analysis = await analyzeErrorText(errorText);
    if (analysis) {
      let parsed = null;
      try {
        parsed = JSON.parse(analysis);
      } catch {
        parsed = null;
      }

      const attachmentName = "AI analysis.txt";
      const payload = parsed
        ? `AI analysis:\nresult: ${parsed.result}\nconfidence: ${parsed.confidence}\nsource: ${parsed.source}\nsuggestion: ${parsed.suggestion}`
        : analysis;

      testInfo.attachments.push({
        name: attachmentName,
        contentType: "text/plain",
        body: Buffer.from(payload, "utf-8"),
      });

      if (testInfo.error) {
        const originalError = testInfo.error;
        const originalMessage =
          typeof originalError === "string"
            ? originalError
            : originalError?.message || "";
        const aiMessage = parsed
          ? `\n\nAI analysis:\n- result: ${parsed.result}\n- confidence: ${parsed.confidence}\n- source: ${parsed.source}\n- suggestion: ${parsed.suggestion}`
          : `\n\nAI analysis:\n${analysis}`;

        const newError = new Error(`${originalMessage}${aiMessage}`);
        if (
          typeof originalError !== "string" &&
          originalError &&
          "stack" in originalError
        ) {
          newError.stack = originalError.stack.replace(
            originalMessage,
            newError.message,
          );
        }
        testInfo.error = newError;
      }
    }
  }
});
