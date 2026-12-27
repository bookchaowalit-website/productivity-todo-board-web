import { test as base, expect } from "@playwright/test";

// Every test also fails on an uncaught error, a console error, a failed request to this app, or sideways scrolling.
export const test = base.extend<{ clean: void }>({
  clean: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      // Statistics scripts exist only on Vercel.
      await page.route(/\/_vercel\//, (route) =>
        route.fulfill({ status: 200, contentType: "text/javascript", body: "" }),
      );
      page.on("pageerror", (error) => problems.push(`uncaught: ${error.message}`));
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(`console: ${message.text()}`);
      });
      page.on("response", (response) => {
        if (response.status() >= 400 && response.url().startsWith(baseURL!))
          problems.push(`${response.status()} ${response.url()}`);
      });
      await use();
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over, "the page scrolls sideways").toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
