import { room, join, check } from "../room.js";
import { tick, view } from "../party.js";
import { takeAction } from "../actions.js";
const clock = (r) => r.paused ?? Date.now();

const json = (obj, status = 200) =>
  Response.json(obj, { status, headers: { "cache-control": "no-store" } });
async function run(db, x) {
  let fresh = ["create", "join"].includes(x.op);
  if (x.op === "state" && !x.seat) return json(null);
  let [code, token] = String(x.seat || "").split(".");
  if (x.op === "join") code = x.code;
  if (x.op !== "create" && !/^[A-F0-9]{8}$/.test(code))
    return x.op === "state"
      ? json(null)
      : json({ error: "Code inconnu." }, 400);

  for (let n = 0; n < 16; n++) {
    let row =
      x.op === "create"
        ? null
        : await db
            .prepare("SELECT body,rev FROM salons WHERE code=?")
            .bind(code)
            .first();
    let r =
      x.op === "create" ? room(x.cap, x.pace) : row && JSON.parse(row.body);
    if (!r)
      return x.op === "state"
        ? json(null)
        : json({ error: "Code inconnu." }, 400);
    let p = fresh
      ? join(r, x.name, x.avatar)
      : r.players.find((q) => q.token === token);
    if (!p)
      return x.op === "state"
        ? json(null)
        : json({ error: "Siège perdu." }, 400);
    let rev = row?.rev || 0,
      dirty = tick(r, clock(r));
    if (!fresh && x.op !== "state") {
      check(x.code === r.code);
      if (x.op === "delete") {
        check(p.id === 0);
        await db.prepare("DELETE FROM salons WHERE code=?").bind(code).run();
        return json(null);
      }
      takeAction(r, p, x, clock(r));
      dirty = true;
    }
    if (fresh || dirty) {
      if (r.messages.length > 500) r.messages = r.messages.slice(-500);
      let body = JSON.stringify(r);
      let res = row
        ? await db
            .prepare(
              "UPDATE salons SET body=?,rev=rev+1 WHERE code=? AND rev=?",
            )
            .bind(body, r.code, rev)
            .run()
        : await db
            .prepare("INSERT INTO salons VALUES(?,?,1)")
            .bind(r.code, body)
            .run();
      if (!res.meta.changes) continue;
      rev++;
    }
    return json({
      ...view(r, p, clock(r)),
      rev,
      ticket: fresh ? r.code + "." + p.token : undefined,
    });
  }
  return json({ error: "Trop de monde au comptoir. Réessaie." }, 409);
}
export default {
  async fetch(req, env) {
    let u = new URL(req.url);
    if (Object.hasOwn(assets, u.pathname)) {
      let [type, data] = assets[u.pathname];
      return new Response(
        Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
        {
          headers: {
            "content-type": type,
            "cache-control": type.startsWith("image/")
              ? "public,max-age=3600"
              : "no-cache",
            "referrer-policy": "no-referrer",
          },
        },
      );
    }
    if (
      req.method !== "POST" ||
      u.pathname !== "/game" ||
      req.headers.get("content-type") !== "application/json"
    )
      return new Response("Introuvable", { status: 404 });
    try {
      let raw = await req.text();
      check(raw.length < 4096);
      return await run(env.DB, JSON.parse(raw));
    } catch (e) {
      if (e.message.includes("D1") || e instanceof TypeError) {
        console.error(e.name);
        return json({ error: "Standard momentanément indisponible." }, 503);
      }
      return json(
        { error: e.constructor === Error ? e.message : "Essaie encore." },
        400,
      );
    }
  },
};
