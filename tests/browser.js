import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: process.env.CHROME });
const url = process.env.URL || "http://localhost:3000";
const errors = [];
async function open(index, code) {
  let page = await b.newPage({
    viewport: { width: index === 1 ? 320 : 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(6000);
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto(url + (code ? "/?join=" + code : ""));
  await page.locator("button").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  if (!code) {
    await page.screenshot({ path: "/tmp/home.png" });
    await page.locator("[data-do=create]").click();
    await page.screenshot({ path: "/tmp/setup.png" });
  }
  await page.fill("[name=name]", "Client " + index);
  await page.locator(".grid button").nth(index).click();
  await page.locator("form .red").click();
  await page.waitForSelector(".invite img");
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  return page;
}
try {
  let a = await open(0),
    code = await a.innerText(".invite h2");
  let others = await Promise.all(
    Array.from({ length: 11 }, (_, i) => open(i + 1, code)),
  );
  await a.waitForFunction(
    () => document.querySelectorAll(".crowd div").length === 12,
  );
  await a.screenshot({ path: "/tmp/lobby.png", fullPage: true });
  let c = others[0];
  await c.click("[data-do=dm]");
  await c.locator(".person").first().click();
  await c.fill("#chat input", "message privé");
  await c.click("#chat button");
  await a.waitForSelector("nav .badge");
  await a.click("[data-do=dm]");
  await a.locator(".person:has(.badge)").click();
  await a.getByText("message privé", { exact: false }).first().waitFor();
  await c.reload();
  await c.waitForSelector(".chat p");
  await c.context().setOffline(true);
  await a.fill("#chat input", "message hors ligne");
  await a.click("#chat button");
  await c.context().setOffline(false);
  await c
    .getByText("message hors ligne", { exact: false })
    .first()
    .waitFor({ timeout: 15000 });
  await a.click("[data-do=play]");
  await a.click("[data-do=start]");
  await Promise.all(
    [a, ...others].map(async (p) => {
      await p.click("[data-do=play]");
      await p.waitForSelector(".mission,.idle");
    }),
  );
  let chosen = [];
  for (let p of [a, ...others])
    if (await p.locator(".mission").count()) chosen.push(p);
  assert(chosen.length);
  await chosen[0].screenshot({ path: "/tmp/task.png", fullPage: true });
  await a.click("[data-do=settings]");
  await a.click("[data-do=pause]");
  await c.getByText("Entracte.").waitFor();
  await a.click("[data-do=settings]");
  await a.click("[data-do=resume]");
  await a.waitForSelector(".mission,.idle");
  a.on("dialog", (d) => d.accept());
  await a.click("[data-do=settings]");
  await a.click("[data-do=end]");
  await c.getByText("Rideau !").waitFor();
  await c.locator("nav [data-do=record]").click();
  let download = c.waitForEvent("download");
  await c.click("[data-do=save]");
  assert((await download).suggestedFilename().endsWith(".png"));
  await c.click("[data-do=paper]");
  await c.waitForSelector(".paper article");
  await a.click("[data-do=settings]");
  await a.click("[data-do=delete]");
  await c.waitForSelector(".front");
  assert.deepEqual(errors, []);
  console.log(
    "12 sessions OK • QR, DM, rechargement, jeu, pause, reprise, bilan PNG, journal, suppression",
  );
} finally {
  await b.close();
}
