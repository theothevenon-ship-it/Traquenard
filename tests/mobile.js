import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  let errors = [];
  p.setDefaultTimeout(11000);
  p.on("pageerror", (err) => errors.push(err.message));
  await p.goto((process.env.URL || "http://localhost:3000") + "/?solo=1");
  await p.waitForSelector("textarea");
  await p.fill("textarea", "un notaire sous acide");
  await p.click("#contribution button");
  await p.waitForSelector(".quote");
  await p.click(".quote");
  await p.waitForSelector(".result");
  await p.screenshot({ path: "/tmp/reveal.png" });
  for (let k of ["price", "five", "judas", "reflex"]) {
    await p.selectOption("#choose", k);
    await p.waitForSelector(".round");
    await p.screenshot({ path: "/tmp/" + k + ".png" });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth === innerWidth,
      ),
    );
  }
  await p.tap(".signal");
  await p.getByText("VAS-Y", { exact: true }).waitFor();
  await p.waitForTimeout(200);
  await p.tap(".signal");
  await p.waitForSelector(".result");
  assert.match(await p.innerText(".result"), /Toi • \d+ ms/);
  await p.selectOption("#choose", "reflex");
  await p.tap(".signal");
  await p.tap(".signal");
  await p.waitForSelector(".result");
  assert.match(await p.innerText(".result"), /Toi • Faux départ/);
  await p.selectOption("#choose", "five");
  for (let i = 0; i < 5; i++) await p.fill("[name=f" + i + "]", "idée " + i);
  await p.click("[data-do=dm]");
  await p.click("[data-do=play]");
  assert.equal(await p.inputValue("[name=f4]"), "idée 4");
  await p.click("#contribution button");
  await p.waitForSelector(".result");
  assert.deepEqual(errors, []);
  console.log(
    "Solo mobile • rédaction, vote, classement, brouillons, réflexe et faux départ OK",
  );
} finally {
  await browser.close();
}
