import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
const consoleErrors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});

const response = await page.goto("http://localhost:3000/", {
  waitUntil: "networkidle",
  timeout: 90000,
});
await page.waitForTimeout(1500);
const title = await page.title();
const visibleText = await page
  .locator("body")
  .innerText({ timeout: 10000 })
  .catch(() => "");
await page.screenshot({
  path: "C:\\Users\\rusla\\AppData\\Local\\Temp\\opencode\\home-live.png",
});

console.log(
  JSON.stringify(
    {
      status: response?.status(),
      title,
      hasContent: visibleText.trim().length > 100,
      errors,
      consoleErrors,
    },
    null,
    2,
  ),
);
await browser.close();
