import { exec } from "child_process";
import * as path from "path";

/**
 * Tự động chạy pipeline: normalize -> export AI suggestions
 * được gọi sau khi tất cả tests kết thúc
 */
export async function autoPipeline() {
  const projectRoot = path.resolve(__dirname, "..");

  return new Promise((resolve, reject) => {
    console.log("\n📊 Starting AI Pipeline...");

    // Chạy normalization
    exec(
      `cd ${projectRoot} && npx ts-node src/preprocessing/runNormalize.ts`,
      (err, stdout, stderr) => {
        if (err) {
          console.error("❌ Normalization failed:", stderr);
          reject(err);
          return;
        }
        console.log("✅ Normalization done");

        // Chạy export results (AI analysis)
        exec(
          `cd ${projectRoot} && python ai/export_results.py`,
          (err2, stdout2, stderr2) => {
            if (err2) {
              console.error("❌ Export failed:", stderr2);
              reject(err2);
              return;
            }
            console.log("✅ AI Analysis exported");

            // Chạy generate HTML report
            exec(
              `cd ${projectRoot} && python ai/generate_report.py`,
              (err3, stdout3, stderr3) => {
                if (err3) {
                  console.warn("⚠️ Report generation skipped:", stderr3);
                  resolve(null);
                  return;
                }
                console.log("✅ HTML Report generated");
                resolve(null);
              },
            );
          },
        );
      },
    );
  });
}
