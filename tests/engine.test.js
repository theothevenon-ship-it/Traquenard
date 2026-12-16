import test from "node:test";
import assert from "node:assert/strict";
import { room, join, mail } from "../room.js";
import { catalog, start, act, tick, view, title } from "../engine.js";
import { jobs, tails, quiz } from "../content.js";
const t = 1800000000000,
  min = 60000;
function setup(seed = 42) {
  let r = room();
  r.seed = seed;
  r.phase = "lobby";
  for (let i = 0; i < 12; i++) join(r, "Convive " + i, i);
  r.phase = "live";
  return r;
}
function send(r, i, value, now) {
  let e = r.event;
  act(r, r.players[i], { event: e.id, version: e.roles[i].at, value }, now);
}
function play(r, now) {
  let e = r.event;
  if (!e) return;
  for (let [n, i] of e.ids.entries()) {
    let m = e.roles[i];
    if (!m.sent || !m.options.length || i in e.answers) continue;
    let answer = m.options[0];
    if (e.k === "top") answer = e.key;
    if (e.k === "duel") answer = e.answer + n;
    if (["guess", "team"].includes(e.k)) answer = e.answer;
    if (e.k === "swap" && n === 2) answer = e.real;
    if (e.k === "spy" && n === 2) answer = r.players[e.ids[0]].name;
    if (e.k === "court") answer = "Acquitté";
    send(r, i, answer, now);
    if (!r.event) break;
  }
}
for (let k in catalog)
  test(k + " • résolution et expiration", () => {
    let r = setup();
    start(r, t, k);
    let original = structuredClone(r);
    assert.throws(() => start(r, t, k));
    for (let i = 0; i < 6 && r.event; i++) {
      tick(r, t + i * min);
      play(r, t + i * min);
    }
    assert(!r.event);
    assert(r.history[0].winners.length > 0);
    assert(
      r.players.every((p) =>
        p.notes.some((n) => n.link === "paper/1" && n.push),
      ),
    );
    let end = original.event.end;
    tick(original, end);
    assert(!original.event);
    assert(!original.history[0].winners.length);
  });
test("Il ne suffit pas de trahir, il faut un témoin", () => {
  let r = setup();
  start(r, t, "rat");
  let [a, b, c] = r.event.ids;
  send(r, b, "Trahir en dévoilant le plan", t);
  send(r, a, "Réussi", t);
  assert.throws(() => send(r, c, "Oui", t));
  tick(r, t + min);
  send(r, c, "Oui", t + min);
  assert.equal(title(r.players[b]), "Judas d’or");
  assert.equal(r.history[0].betrayed, a);
  for (let p of r.players) p.away = ![a, b].includes(p.id);
  start(r, t + 2 * min, "pair");
  assert.match(r.event.roles[a].text, /deuxième chance/);
});
test("Secrets, votes et DM cloisonnés", () => {
  let r = setup();
  start(r, t, "word");
  let [a, b, c] = r.event.ids;
  for (let p of r.players)
    if (p.id !== a)
      assert(!JSON.stringify(view(r, p, t)).includes(r.event.secret));
  mail(r, r.players[b], a, "sens interdit", "abc", t);
  mail(r, r.players[b], a, "sens interdit", "abc", t);
  assert.equal(r.messages.length, 1);
  assert.equal(view(r, r.players[c], t).messages.length, 0);
  tick(r, t + 6 * min);
  start(r, t + 7 * min, "poll");
  send(r, a, "Convive 1", t + 7 * min);
  assert.throws(() => send(r, a, "Convive 2", t + 7 * min));
  let v = view(r, r.players[b], t + 7 * min);
  assert(!("answers" in v.task));
  assert(!("token" in v.players[0]));
  assert(!JSON.stringify(v.paper).includes("sens interdit"));
});
test("Soirée de six heures • charge et rotation", () => {
  let r = setup(),
    events = 0;
  for (let i = 0; i < 360; i++) {
    let now = t + i * min;
    tick(r, now);
    if (i % 7 !== 0) play(r, now);
    if (r.event) assert.equal(new Set(r.event.ids).size, r.event.ids.length);
    if (r.history.length > events) {
      let last = r.history.at(-1);
      assert(!r.history.slice(-5, -1).some((h) => h.k === last.k));
      events++;
    }
  }
  let counts = r.players.map((p) => p.count),
    alerts = r.players.map((p) => p.notes.filter((n) => n.push).length);
  console.log({ events, counts, alerts });
  assert(events >= 25);
  assert(Math.max(...counts) - Math.min(...counts) <= 2);
  assert(Math.max(...alerts) <= 44);
});
test("Contenu", () => {
  assert.equal(new Set(jobs).size, 30);
  assert.equal(new Set(tails).size, 50);
  assert.equal(new Set(quiz.map((q) => q[0])).size, 60);
  assert(quiz.every((q) => q[2].startsWith("https://")));
});
