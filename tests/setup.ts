import { test as base } from "@playwright/test";
import { writeLog, createErrorLog } from "../src/logger/logHelper";

export const test = base.extend({
  page: async ({ page }, use) => {
    await use(page);

    // bắt console error
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        writeLog({
          id: Date.now(),
          text: msg.text(),
          error_type: "console_error",
          time: new Date().toISOString(),
        });
      }
    });
  },
});
