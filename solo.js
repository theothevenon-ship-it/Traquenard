import { room, join, mail } from "./room.js";
import { start, resolve, tick, act, view, catalog, bots } from "./party.js";
const lineup = Object.keys(catalog);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function rehearsal(saved) {
  const r = saved?.alpha === 2 ? saved : room(),
    me = () => r.players[0];
  if (!r.alpha) {
    r.alpha = 2;
    r.practice = true;
    [
      "Toi",
      "Jules",
      "Lulu",
      "Gaston",
      "Gisèle",
      "Raoul",
      "Suzette",
      "Marcel",
      "Léon",
      "Odette",
      "Jojo",
      "Paulette",
    ].forEach((name, i) => join(r, name, i));
    r.phase = "live";
    r.now = Date.now();
    r.cursor = 0;
    next();
  }
  function next(kind) {
    if (r.event) resolve(r, r.now, false, true);
    const k = kind || lineup[r.cursor++ % lineup.length];
    if (!Object.hasOwn(catalog, k)) throw Error("Affaire inconnue");
    // Priority seat for the tester, including the traitor, juror and bookmaker.
    let position = { rat: 1, court: 1, bet: 1, leak: 1, spy: 2 }[k] || 0;
    let scores = r.players.map((p) => p.count);
    me().count = -1;
    let others = r.players.slice(1);
    for (let n = 0; n < position; n++)
      others.splice(Math.floor(Math.random() * others.length), 1)[0].count = -2;
    r.now += 60000;
    start(r, r.now, k);
    r.players.forEach(
      (p, i) => (p.count = scores[i] + Number(r.event.ids.includes(i))),
    );
    if (!r.event.roles[0]?.sent) {
      r.now = r.event.roles[0].at;
      tick(r, r.now);
    }
    r.favorite = pick(r.players).name;
    if (r.event.modern) playBots();
  }
  function playBots() {
    bots(r, r.now, 0);
  }
  function advance() {
    if (!r.event) return;
    r.now += r.event.modern ? 10000 : 60000;
    tick(r, r.now);
    playBots();
  }
  function dispatch(op, x = {}) {
    const p = me();
    if (op === "next") next(x.kind);
    if (op === "advance") advance();
    if (op === "answer") {
      act(r, p, x, r.now);
      playBots();
      for (
        let i = 0;
        i < 6 && r.event && !r.event.modern && 0 in r.event.answers;
        i++
      )
        advance();
    }
    if (op === "end") {
      if (r.event) resolve(r, r.now, true);
      r.phase = "end";
    }
    if (op === "chat") {
      let n = r.messages.length;
      mail(r, p, x.to, x.text, x.nonce, r.now++);
      if (r.messages.length > n)
        mail(
          r,
          r.players[x.to],
          0,
          pick([
            "J’ai rien vu. Et ça vaut mieux.",
            "On en reparle près du buffet.",
            "Compte sur moi. Enfin, à peu près.",
            "Je nie avoir reçu ce message.",
            "Ça reste entre nous et le serveur.",
          ]),
          crypto.randomUUID(),
          r.now++,
        );
    }
    if (["muted", "blocked"].includes(op)) {
      p[op] = p[op].filter((i) => i !== x.to);
      if (x.value) p[op].push(x.to);
    }
    if (op === "read")
      for (let n of p.notes)
        if (
          n.n <= x.n &&
          (n.link === x.link || n.link.startsWith(x.link + "/"))
        )
          n.read = true;
    return {
      ...view(r, p, r.now),
      solo: true,
      kinds: lineup.map((k) => [k, catalog[k][0]]),
    };
  }
  return { dispatch, save: () => JSON.stringify(r) };
}
