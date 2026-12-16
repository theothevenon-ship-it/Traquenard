import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: process.env.CHROME });
try {
  let url = process.env.URL || "http://localhost:3000";
  let p = await b.newPage({ permissions: ["notifications"] });
  const session = await p.context().newCDPSession(p);
  let registrationId;
  session.on("ServiceWorker.workerRegistrationUpdated", ({ registrations }) => {
    registrationId = registrations[0]?.registrationId;
  });
  await session.send("ServiceWorker.enable");
  await p.goto(url);
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await p.reload();
  await p.context().grantPermissions(["notifications"], { origin: url });
  console.log(await p.evaluate(() => Notification.permission));
  let sw = p.context().serviceWorkers()[0];
  await sw.evaluate(() => {
    let show = self.registration.showNotification.bind(self.registration);
    self.calls = [];
    self.registration.showNotification = (title, o) => {
      self.calls.push(o);
      return show(title, o);
    };
  });
  for (let i = 0; i < 2; i++)
    await session.send("ServiceWorker.deliverPushMessage", {
      origin: url,
      registrationId,
      data: JSON.stringify({
        tag: "trial",
        body: "Une enveloppe",
        link: "play/1",
      }),
    });
  await p.waitForTimeout(700);
  let data = await p.evaluate(async () =>
    (await (await navigator.serviceWorker.ready).getNotifications()).map(
      (n) => [n.tag, n.body, n.data],
    ),
  );
  let calls = await sw.evaluate(() => self.calls);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].data, "play/1");
  assert.equal(calls[0].body, "Une enveloppe");
  console.log(
    "Push injecté via CDP • appel à showNotification et déduplication OK. Notifications observées",
    data.length,
  );
} finally {
  await b.close();
}
