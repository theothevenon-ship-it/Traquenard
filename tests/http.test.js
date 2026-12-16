import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import * as web from "web-push";
import { randomBytes } from "node:crypto";
test("VAPID et charge utile chiffrée hors réseau", () => {
  let keys = web.generateVAPIDKeys(),
    user = web.generateVAPIDKeys();
  web.setVapidDetails(
    "mailto:test@example.org",
    keys.publicKey,
    keys.privateKey,
  );
  let req = web.generateRequestDetails(
    {
      endpoint: "https://fcm.googleapis.com/fcm/send/test",
      keys: {
        p256dh: user.publicKey,
        auth: randomBytes(16).toString("base64url"),
      },
    },
    "Un mot discret",
  );
  assert(!req.body.includes("Un mot discret"));
  assert.match(req.headers.Authorization, /vapid/);
});
test("HTTP • 12 sièges, isolation, redémarrage, blocage et vote simultané", async (t) => {
  const DATA = mkdtempSync(path(tmpdir(), "traq-")),
    PORT = "38769",
    url = "http://127.0.0.1:" + PORT;
  let proc, secret;
  async function boot() {
    proc = spawn(process.execPath, ["server.js"], {
      env: {
        ...process.env,
        NODE_ENV: "test",
        ORIGIN: url,
        DATA,
        PORT,
        LAB: "1",
      },
    });
    secret = String((await once(proc.stdout, "data"))[0])
      .trim()
      .split("#")[1];
  }
  async function stop() {
    proc.kill();
    await once(proc, "exit");
  }
  t.after(async () => {
    await stop();
    rmSync(DATA, { recursive: true });
  });
  await boot();
  function client() {
    let cookie = "",
      code;
    return async (op, data = {}, status = 200) => {
      let res = await fetch(url + (op ? "/api" : "/state"), {
        headers: { cookie, "content-type": "application/json" },
        method: op ? "POST" : "GET",
        body: op ? JSON.stringify({ code, op, ...data }) : undefined,
      });
      let obj = await res.json();
      assert.equal(res.status, status, JSON.stringify(obj).slice(0, 200));
      if (res.headers.has("set-cookie"))
        cookie = res.headers.get("set-cookie").split(";")[0];
      if (obj?.code) code = obj.code;
      return obj;
    };
  }
  let users = Array.from({ length: 12 }, client),
    host = users[0];
  let { code } = await host("create", { name: "Hôte", avatar: 0 });
  await Promise.all(
    users
      .slice(1)
      .map((u, i) => u("join", { name: "A" + i, avatar: i + 1, code })),
  );
  assert.equal((await host()).players.length, 12);
  await client()("join", { code, name: "Intrus", avatar: 0 }, 400);
  let stranger = client();
  await stranger("create", { name: "Ailleurs", avatar: 0 });
  await stranger("chat", { code, to: 0, text: "non", nonce: "1" }, 400);
  await users[1]("start", {}, 400);
  await users[2]("delete", {}, 400);
  await users[2]("lab", { secret: "non", cmd: "new" }, 400);
  await host("subscribe", { sub: { endpoint: url } }, 400);
  await users[1]("chat", { to: 2, text: "chut", nonce: "n" });
  assert.equal((await host()).messages.length, 0);
  await users[2]("blocked", { value: true, to: 1 });
  await users[1]("chat", { to: 2, text: "chut", nonce: "n2" }, 400);
  await host("start");
  let paused = await host("pause");
  await stop();
  await boot();
  assert.equal((await host()).now, paused.now);
  assert.equal((await users[2]()).messages[0].text, "chut");
  await host("resume");
  await host("end");
  await host("delete");
  assert.equal(await users[1](), null);
  let lab = client(),
    labCode = (await lab("lab", { secret, cmd: "new" })).code;
  let game = await lab("lab", { secret, cmd: "force", kind: "poll" });
  let clients = Array.from({ length: 12 }, client);
  let states = await Promise.all(
    clients.map((u, player) =>
      u("lab", { secret, code: labCode, player, cmd: "switch" }),
    ),
  );
  let ballots = states.map((s) => ({
    event: s.view.task.id,
    value: s.view.task.options[0],
    version: s.view.task.version,
  }));
  let results = await Promise.all(
    clients.map((u, i) => u("answer", ballots[i])),
  );
  assert(results.every((s) => !JSON.stringify(s).includes('"answers"')));
  assert.equal((await clients[0]()).paper.length, 1);
  await clients[0]("answer", ballots[0], 400);
  let sim = await lab("lab", { secret, cmd: "time", minutes: 360, auto: true });
  assert(sim.history.length > 20);
});
