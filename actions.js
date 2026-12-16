import { check, mail, note } from "./room.js";
import { act, start, resolve } from "./party.js";
export function takeAction(r, p, x, t, subscribe) {
  let op = x.op;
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
    check(subscribe);
    subscribe(r, p, x, t);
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
      for (const leak of r.reveals || []) leak.at += delay;
      for (let current of [r.event, r.side].filter(Boolean)) {
        current.begin += delay;
        current.end += delay;
        for (let role of Object.values(current.roles))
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
      check(
        r.phase === "live" && x.event && x.event === (r.event || r.side)?.id,
      );
      resolve(r, t, false, true);
    } else if (op === "end") {
      check(["live", "pause"].includes(r.phase));
      resolve(r, t, true);
      r.phase = "end";
      delete r.paused;
      for (let q of r.players)
        note(r, q, "Dernière édition !", "paper", t + 3600000);
    } else check(false);
  }
}
