function randomBytes(n){
const bytes=crypto.getRandomValues(new Uint8Array(n))
return {toString:()=>Array.from(bytes,v=>v.toString(16).padStart(2,"0")).join(""),readUInt32LE:()=>new DataView(bytes.buffer).getUint32(0,true)}
}
export function check(ok, msg = "Action indisponible") {
  if (!ok) throw new Error(msg);
}
export const id = () => randomBytes(18).toString("hex");
export function room(cap = 12, pace = 1) {
  check(
    Number.isInteger(cap) && cap >= 3 && cap <= 12 && [0, 1, 2].includes(pace),
  );
  return {
    cap,
    pace,
    code: randomBytes(4).toString("hex").toUpperCase(),
    phase: "lobby",
    players: [],
    messages: [],
    history: [],
    paper: [],
    seq: 0,
    round: 0,
    seed: randomBytes(4).readUInt32LE(),
    next: 0,
    toast: 0,
  };
}
export function join(r, name, avatar) {
  check(
    r.phase === "lobby" && r.players.length < r.cap,
    "Guichet fermé ou salon complet.",
  );
  check(
    typeof name === "string" &&
      /^[\p{L}\p{M}0-9 .’_-]{1,18}$/u.test(name) &&
      name.trim(),
    "Surnom invalide.",
  );
  check(
    !r.players.some((p) => p.name.toLowerCase() === name.trim().toLowerCase()),
    "Ce nom est déjà pris.",
  );
  check(Number.isInteger(avatar) && avatar >= 0 && avatar < 12);
  const p = {
    id: r.players.length,
    name: name.trim(),
    avatar,
    token: id(),
    stats: {},
    notes: [],
    log: [],
    blocked: [],
    muted: [],
    count: 0,
    last: 0,
  };
  r.players.push(p);
  return p;
}
export function note(
  r,
  p,
  body,
  link = "play",
  until = Date.now() + 900000,
  push = true,
) {
  p.notes.unshift({ n: ++r.seq, body, link, until, push: push && !p.silent });
  p.notes.length = Math.min(100, p.notes.length);
}
export function mail(r, p, to, text, nonce, now) {
  const q = r.players[to];
  check(
    Number.isInteger(to) &&
      q &&
      q !== p &&
      !q.blocked.includes(p.id) &&
      !p.blocked.includes(to) &&
      r.phase !== "end",
    "Conversation indisponible.",
  );
  check(
    typeof text === "string" &&
      text.trim() &&
      text.length <= 400 &&
      typeof nonce === "string" &&
      nonce.length <= 60,
  );
  if (r.messages.some((m) => m.from === p.id && m.nonce === nonce)) return;
  check(
    r.messages.filter((m) => m.from === p.id && now - m.at < 10000).length < 5,
    "Respire un peu avant de renvoyer un mot.",
  );
  r.messages.push({ from: p.id, to, text: text.trim(), at: now, nonce });
  if (r.messages.length > 3000) r.messages.shift();
  note(
    r,
    q,
    "Un individu douteux sollicite ta confiance.",
    "dm/" + p.id,
    now + 3600000,
    !q.muted.includes(p.id),
  );
}
