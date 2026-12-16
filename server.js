import http from "node:http";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import * as push from "web-push";
import QR from "qrcode";
import { join, room, check, mail, note, id } from "./room.js";
import { tick, view, act, start, resolve, catalog } from "./engine.js";
const dir = process.env.DATA || "data",
  port = Number(process.env.PORT || 3000),
  prod = process.env.NODE_ENV === "production";
const lab = !prod && process.env.LAB === "1" ? id() : null;
if (
  prod &&
  (!/^https:\/\/[^/]+$/.test(process.env.ORIGIN || "") || !process.env.CONTACT)
)
  throw Error("ORIGIN HTTPS sans barre finale et CONTACT requis");
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(dir + "/tables.sqlite");
db.exec(
  "PRAGMA journal_mode=WAL;CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY, body TEXT)",
);
const rooms = new Map(
  db
    .prepare("SELECT * FROM rooms")
    .all()
    .map((row) => [row.code, JSON.parse(row.body)]),
);
const save = db.prepare("INSERT OR REPLACE INTO rooms VALUES(?,?)");
const keyFile = dir + "/keys.json";
if (!fs.existsSync(keyFile))
  fs.writeFileSync(keyFile, JSON.stringify(push.generateVAPIDKeys()), {
    mode: 0o600,
  });
const keys = JSON.parse(fs.readFileSync(keyFile));
push.setVapidDetails(
  process.env.CONTACT || "mailto:admin@example.org",
  keys.publicKey,
  keys.privateKey,
);
const streams = new Map(),
  rates = new Map();
function clock(r) {
  return r.paused ?? Date.now() + (r.offset || 0);
}
function projection(r, p) {
  return { ...view(r, p, clock(r)), key: keys.publicKey, lab: !!r.lab };
}
function persist(r) {
  save.run(r.code, JSON.stringify(r));
}
function commit(r) {
  const sent = r.sent || 0;
  r.sent = r.seq;
  persist(r);
  for (let p of r.players) {
    let data;
    for (let stream of streams.get(p.token) || []) {
      data ??= "data: " + JSON.stringify(projection(r, p)) + "\n\n";
      stream.write(data);
    }
    for (let n of p.notes) {
      if (
        n.n <= sent ||
        !n.push ||
        n.read ||
        !p.sub ||
        p.silent ||
        r.phase === "pause"
      )
        continue;
      let sub = p.sub;
      push
        .sendNotification(
          sub,
          JSON.stringify({
            body: n.body,
            link: n.link,
            tag: r.code + "-" + n.n,
          }),
          {
            TTL: Math.max(
              1,
              Math.min(600, Math.floor((n.until - clock(r)) / 1000)),
            ),
            timeout: 8000,
          },
        )
        .catch((err) => {
          if (
            [404, 410].includes(err.statusCode) &&
            sub === p.sub &&
            rooms.get(r.code) === r
          ) {
            delete p.sub;
            persist(r);
          } else console.warn("Push indisponible", err.statusCode || "réseau");
        });
    }
  }
}
function auth(req) {
  let token = req.headers.cookie?.match(
    /(?:^|; *)seat=([a-f0-9]{36})(?:;|$)/,
  )?.[1];
  for (let r of rooms.values()) {
    let p = r.players.find((p) => p.token === token);
    if (p && (!r.lab || lab)) return [r, p];
  }
  return [];
}
function cookie(res, p) {
  res.setHeader(
    "Set-Cookie",
    "seat=" +
      p.token +
      "; HttpOnly; SameSite=Lax; Path=/; Max-Age=172800" +
      (prod ? "; Secure" : ""),
  );
}
function action(r, p, x) {
  let t = clock(r),
    op = x.op;
  if (tick(r, t)) commit(r);
  if (op === "answer") act(r, p, x, t);
  else if (op === "chat")
    mail(r, p, x.to, x.text, x.nonce, Date.now() + (r.offset || 0));
  else if (op === "read") {
    for (let n of p.notes)
      if (
        n.n <= x.n &&
        (n.link === x.link ||
          (["paper", "play"].includes(x.link) &&
            n.link.startsWith(x.link + "/")))
      )
        n.read = true;
  } else if (["away", "silent"].includes(op)) p[op] = !!x.value;
  else if (["blocked", "muted"].includes(op)) {
    check(Number.isInteger(x.to) && r.players[x.to] && x.to !== p.id);
    p[op] = p[op].filter((i) => i !== x.to);
    if (x.value) p[op].push(x.to);
  } else if (op === "subscribe") {
    check(
      Date.now() - (p.lastSubscribe || 0) > 10000,
      "Attends dix secondes avant un autre essai.",
    );
    p.lastSubscribe = Date.now();
    let s = x.sub,
      u = new URL(s.endpoint);
    check(
      u.origin === "https://fcm.googleapis.com" ||
        /^https:\/\/(?:[a-z0-9-]+\.)?(?:push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(
          u.origin,
        ),
    );
    check(
      !u.username &&
        !u.password &&
        typeof s.keys.auth === "string" &&
        typeof s.keys.p256dh === "string",
    );
    let sub = {
      endpoint: u.href,
      keys: { auth: s.keys.auth, p256dh: s.keys.p256dh },
    };
    push.generateRequestDetails(sub, "essai");
    for (let other of rooms.values())
      for (let seat of other.players)
        if (seat !== p && seat.sub?.endpoint === sub.endpoint) {
          delete seat.sub;
          persist(other);
        }
    p.sub = sub;
    note(r, p, "Le standard fonctionne.", "play", t + 60000);
  } else {
    check(p.id === 0, "Réservé au patron.");
    if (op === "start") {
      check(
        r.phase === "lobby" && r.players.length >= 3,
        "Il faut trois convives.",
      );
      r.phase = "live";
      start(r, t);
    } else if (op === "pause") {
      check(r.phase === "live");
      r.paused = t;
      r.phase = "pause";
    } else if (op === "resume") {
      check(r.phase === "pause");
      const delay = Date.now() + (r.offset || 0) - t;
      r.next += delay;
      if (r.event) {
        r.event.begin += delay;
        r.event.end += delay;
        for (let role of Object.values(r.event.roles))
          if (!role.sent) role.at += delay;
      }
      for (let player of r.players)
        for (let n of player.notes) if (n.until > t) n.until += delay;
      delete r.paused;
      r.phase = "live";
      for (let q of r.players)
        if (r.event?.roles[q.id]?.sent && !(q.id in r.event.answers))
          note(r, q, "Le comptoir rouvre.", "play/" + r.event.id, r.event.end);
    } else if (op === "skip") {
      check(r.phase === "live" && r.event && x.event === r.event.id);
      resolve(r, t, false, true);
    } else if (op === "end") {
      check(["live", "pause"].includes(r.phase));
      if (r.event) resolve(r, t, true);
      r.phase = "end";
      delete r.paused;
      for (let q of r.players)
        note(r, q, "Dernière édition !", "paper", t + 3600000);
    } else check(false);
  }
}
const staticFiles = {
  "/": "index.html",
  "/app.js": "app.js",
  ...Object.fromEntries(["solo","engine","content","room"].map(name=>["/"+name+".js","../"+name+".js"])),
  "/style.css": "style.css",
  "/sw.js": "sw.js",
  "/manifest.webmanifest": "manifest.webmanifest",
  "/faces.webp": "faces.webp",
  "/cover.webp": "cover.webp",
  "/192.png": "192.png",
  "/512.png": "512.png",
  "/anton.woff2":
    "../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
  "/barlow.woff2":
    "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2",
};
const types = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  webmanifest: "application/manifest+json",
  webp: "image/webp",
  png: "image/png",
  woff2: "font/woff2",
};
function labAction(x, res) {
  check(lab && x.secret === lab);
  let r = rooms.get(x.code);
  if (x.cmd === "new") {
    r = room();
    r.lab = true;
    rooms.set(r.code, r);
    for (let i = 0; i < 12; i++) join(r, "Zigoto " + (i + 1), i);
    r.phase = "live";
    r.next = clock(r) + 60000;
  }
  check(r?.lab);
  let p = r.players[x.player || 0];
  check(p);
  if (x.cmd === "force") {
    if (r.event) resolve(r, clock(r), false, true);
    start(r, clock(r), x.kind);
  }
  if (x.cmd === "time") {
    for (let i = 0; i < Math.min(x.minutes, 480); i++) {
      r.offset = (r.offset || 0) + 60000;
      tick(r, clock(r));
      if (x.auto) bots(r);
    }
  }
  if (x.cmd === "bots") bots(r);
  if (x.cmd === "test")
    note(r, p, "Essai du standard.", "play", clock(r) + 60000);
  if (x.cmd === "end") action(r, r.players[0], { op: "end" });
  cookie(res, p);
  commit(r);
  return {
    kinds: catalog,
    code: r.code,
    view: projection(r, p),
    event: r.event,
    history: r.history,
  };
}
function bots(r) {
  for (let p of r.players) {
    let e = r.event,
      m = e?.roles[p.id];
    if (m?.sent && !(p.id in e.answers) && m.options.length)
      act(
        r,
        p,
        {
          event: e.id,
          version: m.at,
          value:
            e.k === "top"
              ? m.options.slice(0, 5)
              : m.options === "number"
                ? 42
                : m.options[0],
        },
        clock(r),
      );
  }
}
const server = http.createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  );
  function json(data, status = 200) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  }
  try {
    let url = new URL(req.url, "http://localhost"),
      path = url.pathname;
    if (lab && ["/lab", "/lab.js"].includes(path))
      staticFiles[path] = path === "/lab" ? "lab.html" : "lab.js";
    if (Object.hasOwn(staticFiles, path)) {
      let file = staticFiles[path];
      res.setHeader("Content-Type", types[file.split(".").pop()]);
      return res.end(fs.readFileSync("public/" + file));
    }
    if (req.method === "GET") {
      let [r, p] = auth(req);
      if (path === "/state") return json(r ? projection(r, p) : null);
      check(r);
      if (path === "/qr")
        return json(
          await QR.toDataURL(
            (process.env.ORIGIN || "http://" + req.headers.host) +
              "/?join=" +
              r.code,
            { margin: 2 },
          ),
        );
      check(path === "/events");
      let set = streams.get(p.token) || new Set();
      check(set.size < 6);
      streams.set(p.token, set);
      set.add(res);
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "X-Accel-Buffering": "no",
      });
      res.write(
        "retry: 2000\ndata: " + JSON.stringify(projection(r, p)) + "\n\n",
      );
      res.on("close", () => {
        set.delete(res);
        if (!set.size) streams.delete(p.token);
      });
      return;
    }
    check(
      req.method === "POST" &&
        path === "/api" &&
        req.headers["content-type"] === "application/json" &&
        (!req.headers.origin ||
          req.headers.origin ===
            (process.env.ORIGIN || "http://" + req.headers.host)),
    );
    let raw = "";
    req.setEncoding("utf8");
    for await (let chunk of req) {
      raw += chunk;
      check(raw.length < 8192);
    }
    let x = JSON.parse(raw),
      [r, p] = auth(req);
    if (x.op === "lab") return json(labAction(x, res));
    if (["create", "join"].includes(x.op)) {
      let ip = req.socket.remoteAddress,
        rate = (rates.get(ip) || 0) + 1;
      rates.set(ip, rate);
      check(rate <= 80, "Guichet saturé. Réessaie dans une minute.");
      r = x.op === "create" ? room(x.cap, x.pace) : rooms.get(x.code);
      check(r && !r.lab, "Code inconnu.");
      p = join(r, x.name, x.avatar);
      rooms.set(r.code, r);
      cookie(res, p);
    } else {
      check(r && p && r.code === x.code, "Session perdue. Recharge la page.");
      if (x.op === "delete") {
        check(p.id === 0);
        db.prepare("DELETE FROM rooms WHERE code=?").run(r.code);
        rooms.delete(r.code);
        for (let q of r.players)
          for (let s of streams.get(q.token) || []) s.end("data: null\n\n");
        return json(null);
      }
      action(r, p, x);
    }
    commit(r);
    json(projection(r, p));
  } catch (err) {
    json(
      { error: err.constructor === Error ? err.message : "Requête invalide." },
      400,
    );
  }
});
setInterval(() => {
  for (let r of rooms.values())
    if ((!r.lab || lab) && tick(r, clock(r))) commit(r);
}, 1000);
setInterval(() => {
  for (let set of streams.values()) for (let s of set) s.write(": ping\n\n");
}, 15000);
setInterval(() => rates.clear(), 60000);
server.listen(port, lab ? "127.0.0.1" : process.env.HOST || "0.0.0.0", () =>
  console.log(
    "Traquenard http://localhost:" + port + (lab ? "/lab#" + lab : ""),
  ),
);
