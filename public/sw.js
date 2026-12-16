self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let { body, tag, link } = e.data.json();
  e.waitUntil(
    self.registration.showNotification("TRAQUENARD", {
      body,
      tag,
      icon: "/192.png",
      data: link,
    }),
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    (async () => {
      let url = new URL("/#" + e.notification.data, self.location.origin).href;
      let list = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      let c = list.find((c) => new URL(c.url).pathname === "/");
      if (c) {
        c.postMessage(e.notification.data);
        await c.focus();
      } else await self.clients.openWindow(url);
    })(),
  );
});
