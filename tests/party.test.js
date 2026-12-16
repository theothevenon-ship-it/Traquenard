import { room, join } from "../room.js";
import {
  start,
  resolve,
  tick,
  act,
  view,
  bots,
  weights,
  catalog,
} from "../party.js";
import assert from "node:assert/strict";
import test from "node:test";
const t = 1800000000000;
function make(n = 12) {
  const r = room();
  r.seed = 4321;
  for (let i = 0; i < n; i++) join(r, "P" + i, i);
  r.phase = "live";
  return r;
}
function send(r, i, value) {
  let e = r.event;
  act(r, r.players[i], { event: e.id, version: e.version, value }, t);
}
test("Propositions sous scellés, vote anonyme, doublons et égalité", () => {
  let r = make(3);
  start(r, t, "sans");
  assert.throws(() => send(r, 1, " "));
  send(r, 1, "un cuirassé");
  assert.throws(() => send(r, 1, "autre"));
  assert(!JSON.stringify(view(r, r.players[0], t)).includes("cuirassé"));
  send(r, 0, "un cardigan");
  send(r, 2, "une chèvre");
  let ballot = r.event;
  for (let i = 0; i < 3; i++) {
    let task = view(r, r.players[i], t).task;
    assert(!task.labels.some((v) => v.includes(ballot.writing[i])));
    assert(!JSON.stringify(task).includes('"by"'));
    assert.throws(() =>
      send(r, i, String(ballot.choices.findIndex((p) => p.by.includes(i)))),
    );
    send(
      r,
      i,
      String(ballot.choices.findIndex((p) => p.by.includes((i + 1) % 3))),
    );
  }
  assert.equal(r.history[0].winners.length, 3);
  assert.match(r.paper[0].text, /cuirassé/);
});
test("Les jeux passent et expirent même sans réponse", () => {
  for (let k in catalog) {
    let r = make();
    start(r, t, k);
    let e = r.event;
    for (let i of e.ids)
      if (
        e === r.event &&
        e.roles[i]?.sent &&
        e.roles[i].options.length &&
        !(i in e.answers)
      )
        act(
          r,
          r.players[i],
          { event: e.id, version: e.roles[i].at, value: null },
          t,
        );
    for (let j = 0; r.event && j < 12; j++) tick(r, r.event.end);
    assert(!r.event, k);
  }
});
test("Deux équipes, réponse masquée, traître facultatif", () => {
  let flags = new Set();
  for (let n = 0; n < 40; n++) {
    let r = make();
    r.seed += n * 128;
    start(r, t, "sabot");
    let e = r.event;
    flags.add(e.mole != null);
    for (let p of r.players) {
      let m = view(r, p, t).task;
      assert.equal(!!m.secret, p.id === e.mole);
      assert(!("a" in m));
    }
    bots(r, t);
    assert(!r.event);
  }
  assert.equal(flags.size, 2);
});
test("Top libre normalisé sans double compte", () => {
  let r = make(3);
  start(r, t, "five");
  let e = r.event;
  assert(!("key" in view(r, r.players[0], t).task));
  send(
    r,
    0,
    e.key.map((v) => v.toUpperCase()),
  );
  send(r, 1, Array(5).fill(e.key[0]));
  send(r, 2, null);
  assert.equal(e.scores[0], 7);
  assert.equal(e.scores[1], 1);
});
test("Un salon isolé à douze, six heures et cinq familles mesurées", () => {
  let r = make(),
    parallel = 0;
  for (let seconds = 0; seconds < 21600; seconds += 10) {
    let time = t + seconds * 1000;
    tick(r, time);
    if (r.side && r.event) {
      parallel++;
      assert(!r.side.ids.some((i) => r.event.ids.includes(i)));
    }
    if (seconds % 50 === 0) bots(r, time);
  }
  console.log(
    "Six heures",
    r.draws.length,
    weights.map((_, i) => r.draws.filter((d) => d.group === i).length),
    parallel,
  );
  assert(r.draws.length >= 30);
  assert(parallel > 0);
});
test("Distribution, 1000 affaires", () => {
  let r = make(),
    full = 0;
  for (let i = 0; i < 1000; i++) {
    let now = t + i * 900000;
    start(r, now);
    if (r.event?.ids.length === 12) full++;
    resolve(r, now + 600000, true);
  }
  let rates = weights.map(
    (_, i) => r.draws.filter((d) => d.group === i).length / 10,
  );
  console.log("Ratios", rates, "12 joueurs", full);
  rates.forEach((v, i) => assert(Math.abs(v - weights[i]) < 5));
  assert(full > 500);
});
import { takeAction } from "../actions.js";
test("Passage à vide et mission latérale sans divulgation", () => {
  let r = make();
  r.weights = [0, 0, 0, 100, 0];
  r.players[0].away = true;
  start(r, t);
  let host = view(r, r.players[0], t);
  assert(!host.task);
  assert.equal(host.active, r.side.id);
  assert.throws(() =>
    takeAction(r, r.players[2], { op: "skip", event: host.active }, t),
  );
  takeAction(r, r.players[0], { op: "skip", event: host.active }, t);
  assert(!r.side);
  assert(!r.event);
});
