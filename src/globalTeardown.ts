import { exec } from "child_process";
import * as fs from "fs";
import * as path from "path";

/**
 * Global teardown - chạy sau tất cả tests kết thúc
 * Tự động trigger pipeline: normalize -> export AI results -> generate JSON report
 */
export default async function globalTeardown() {
  const projectRoot = path.resolve(__dirname, "..");

  return new Promise<void>((resolve) => {
    console.log("\n\n" + "=".repeat(60));
    console.log("🚀 Starting Auto AI Pipeline...");
    console.log("=".repeat(60));

    // Chạy normalization cho giai đoạn 4
    exec(
      `cd ${projectRoot} && npx ts-node src/preprocessing/runNormalizeStage4.ts`,
      (err, stdout, stderr) => {
        if (err) {
          console.error("❌ Normalization failed:", stderr);
          resolve();
          return;
        }
        console.log("✅ Step 1: Normalization completed");

        // Chạy auto retrain
        exec(
          `cd ${projectRoot} && python ai/auto_retrain.py`,
          (err1, stdout1, stderr1) => {
            if (err1) {
              console.warn("⚠️ Step 2a: Auto retrain skipped");
            } else {
              console.log("✅ Step 2a: Model retrained (if needed)");
            }

            // Chạy export results (AI analysis)
            exec(
              `cd ${projectRoot} && python ai/export_results.py`,

              (err2, stdout2, stderr2) => {
                if (err2) {
                  console.error("❌ Export failed:", stderr2);
                  resolve();
                  return;
                }
                console.log("✅ Step 2b: AI Analysis completed");
                console.log(
                  "📄 JSON reports saved: results/ai_analysis.json and results/reports.json",
                );

                const intermediatePath = path.resolve(
                  projectRoot,
                  "results",
                  "ai_analysis_normalized.json",
                );
                if (fs.existsSync(intermediatePath)) {
                  fs.unlinkSync(intermediatePath);
                  console.log(
                    "🧹 Removed intermediate file:",
                    intermediatePath,
                  );
                }

                console.log("\n" + "=".repeat(60));
                console.log("🎉 AI Pipeline completed successfully!");
                console.log("=".repeat(60) + "\n");
                resolve();
              },
            );
          },
        );
      },
    );
  });
}
