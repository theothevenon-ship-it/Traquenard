import { check, note } from "./room.js";
import { jobs, polls, words, quiz, tails, ranks } from "./content.js";
const minute = 60000;
// title, family, participant count (0 = whole table), weight
export const catalog = {
  job: ["Service discret", "Mission", 1, 16],
  bluff: ["Le Mythomane", "Bluff", 1, 9],
  pair: ["Le Complot", "Alliance", 2, 11],
  duel: ["À vue de nez", "Duel", 2, 8],
  top: ["Top 5", "Classement", 2, 3],
  guess: ["Le Puits de science", "Culture", 2, 6],
  word: ["Le Mot maudit", "Enquête", 3, 5],
  rat: ["Le Faux Frère", "Trahison", 3, 4],
  bet: ["Le Pigeon", "Pari", 3, 4],
  spy: ["Le Contre-espion", "Règle clandestine", 3, 4],
  swap: ["Le Contre-ordre", "Surprise", 3, 5],
  team: ["Le Saboteur", "Sabotage", 4, 9],
  poll: ["Le Sondage assassin", "Vote", 0, 4],
  court: ["Le Tribunal des cons", "Tribunal", 0, 3],
  choir: ["Le Grand Déballage", "Collectif", 0, 3],
  leak: ["La Fuite", "Pouvoir", 2, 6],
};
const rand = (r) =>
  (r.seed = (Math.imul(1664525, r.seed) + 1013904223) >>> 0) / 4294967296;
function shuffle(r, list) {
  let a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(rand(r) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function draw(r, key, list) {
  if (!r[key]?.length) r[key] = shuffle(r, list);
  return r[key].pop();
}
function stat(p, k) {
  p.stats[k] = (p.stats[k] || 0) + 1;
}
const yes = ["Réussi", "Raté"],
  ok = ["Je confirme", "Je conteste"];
export function start(r, t, forced) {
  check(!r.event && r.phase === "live");
  let pool = shuffle(
    r,
    r.players.filter((p) => !p.away),
  ).sort((a, b) => a.count - b.count || a.last - b.last);
  let eligible = Object.keys(catalog).filter(
    (k) => catalog[k][2] <= pool.length && (catalog[k][2] || pool.length >= 3),
  );
  if (!eligible.length) {
    r.next = t + minute;
    return;
  }
  let choices = eligible.filter(
    (k) =>
      !r.history.slice(-4).some((h) => h.k === k) &&
      (catalog[k][2] || !r.history.slice(-3).some((h) => !catalog[h.k]?.[2])),
  );
  if (!choices.length) choices = eligible;
  let roll = rand(r) * choices.reduce((s, k) => s + catalog[k][3], 0);
  let k = forced || choices.find((k) => (roll -= catalog[k][3]) < 0);
  check(eligible.includes(k));
  let [title, family, size] = catalog[k];
  let a = pool.shift();
  const past = (p) =>
    r.history.filter(
      (h) => h.ids.includes(a.id) && h.ids.includes(p.id) && h.ids.length <= 4,
    );
  if (size >= 2)
    pool.sort((x, y) => x.count - y.count || past(x).length - past(y).length);
  if (k === "pair") {
    let ex = pool.find((p) =>
      past(p).some(
        (h) =>
          [a.id, p.id].includes(h.betrayed) && [a.id, p.id].includes(h.traitor),
      ),
    );
    if (ex && rand(r) < 0.65) pool.unshift(...pool.splice(pool.indexOf(ex), 1));
  }
  let group = [a, ...pool].slice(0, size || undefined),
    ids = group.map((p) => p.id);
  let [A, B, C, D] = group.map((p) => p.name);
  let e = (r.event = {
    id: ++r.round,
    k,
    title,
    family,
    ids,
    begin: t,
    end: t + (size ? 6 : 3) * minute,
    roles: {},
    answers: {},
    stage: 0,
  });
  for (let p of group) {
    p.count++;
    p.last = e.id;
  }
  function give(i, text, options = yes, delay = 0, peer) {
    e.roles[ids[i]] = {
      text,
      options,
      at: t + delay * minute,
      peer: ids[peer],
    };
  }
  const job = () => draw(r, "jobs", jobs),
    word = () => draw(r, "words", words);
  switch (k) {
    case "job":
      give(0, job());
      break;
    case "bluff":
      give(
        0,
        "Fais croire à deux personnes que " +
          draw(r, "lies", [
            "la Gazette est rédigée par un invité.",
            "les prénoms en A ont deux voix.",
            "un verre vide annule les duels.",
            "un joueur a reçu sa mission hier.",
          ]),
      );
      break;
    case "pair":
    case "rat": {
      let old = past(group[1]).some(
        (h) =>
          [a.id, group[1].id].includes(h.betrayed) &&
          [a.id, group[1].id].includes(h.traitor),
      );
      let task =
        k === "pair"
          ? draw(r, "pairs", [
              "Faites applaudir un objet à trois personnes.",
              "Faites croire que vous avez le même parrain.",
              "Lancez une ola à table sans dire « ola ».",
              "Faites attribuer un nom de rue au couloir.",
              "Convainquez deux amis de former une chorale.",
              "Faites adopter un cri de ralliement au buffet.",
            ])
          : "Faites croire que " + C + " peut annuler les votes.";
      for (let i of [0, 1]) {
        stat(group[i], "Alliances");
        give(
          i,
          (old ? "Après votre trahison, deuxième chance. " : "") +
            "Avec " +
            [B, A][i] +
            " • " +
            task,
          i === 1 && k === "rat"
            ? ["Fidèle", "Trahir en dévoilant le plan"]
            : yes,
          0,
          1 - i,
        );
      }
      if (k === "rat")
        give(
          2,
          "On t’invente un pouvoir. Quelqu’un a-t-il vendu la mèche ?",
          ["Oui", "Non"],
          1,
        );
      break;
    }
    case "word":
      e.secret = word();
      give(0, "Fais dire « " + e.secret + " » à " + B + ".", yes, 0, 1);
      give(1, "On veut te faire dire un mot. Méfie-toi.", [], 1);
      give(
        2,
        A +
          " cherche à faire dire « " +
          e.secret +
          " » à " +
          B +
          ". Préviens ou embrouille la cible.",
        ["Prévenir", "Brouiller les pistes"],
        2,
        1,
      );
      break;
    case "bet":
      give(0, job());
      give(
        1,
        "Parie sur la réussite de " + A + ".",
        ["Ça passe", "Ça casse"],
        0.25,
      );
      give(
        2,
        A +
          " doit réussir ceci • " +
          e.roles[a.id].text +
          " Observe discrètement.",
        ok,
        0.5,
        0,
      );
      break;
    case "spy":
      e.secret = word();
      give(0, "Glisse « " + e.secret + " » dans la discussion avec " + C + ".");
      give(
        1,
        "Couvre la piste en parlant de cuisine à " + C + ".",
        yes,
        0.25,
        0,
      );
      give(
        2,
        "Qui a reçu un mot de passe ? Indice à mi-parcours.",
        shuffle(r, [A, B]),
        1,
      );
      break;
    case "swap":
      e.secret = word();
      give(
        0,
        "Fais répéter « " + e.secret + " » à " + B + ". Attends le feu vert.",
        [],
      );
      give(1, "Si on te souffle un mot, répète-le à " + C + ".", yes, 0.5, 2);
      give(2, "Un mot va circuler. Garde l’oreille ouverte.", [], 1);
      break;
    case "leak":
      give(0, job());
      give(
        1,
        "Pouvoir unique • publier un indice sur la mission de " + A + " ?",
        ["Faire fuiter", "Garder le secret"],
        0.25,
      );
      break;
    case "top": {
      let [q, key, list, source] = draw(r, "ranks", ranks);
      e.question = q;
      e.key = key;
      e.source = source;
      let opts = shuffle(r, list);
      for (let i of [0, 1])
        give(
          i,
          "Contre " + [B, A][i] + " • Touche dans l’ordre. " + q,
          opts,
          0,
          1 - i,
        );
      break;
    }
    case "duel":
    case "guess":
    case "team": {
      let numeric = k === "duel";
      let [q, answer, source] = draw(
        r,
        numeric ? "numbers" : "questions",
        quiz.filter((x) => (typeof x[1] === "number") === numeric),
      );
      e.question = q;
      e.answer = answer;
      e.source = source;
      let opts = numeric
        ? "number"
        : shuffle(r, [
            answer,
            ...shuffle(r, [
              ...new Set(
                quiz
                  .filter((x) => x[2] === source && x[1] !== answer)
                  .map((x) => x[1]),
              ),
            ]).slice(0, 3),
          ]);
      if (k === "team" && rand(r) < 0.65) e.mole = ids[Math.floor(rand(r) * 4)];
      group.forEach((p, i) =>
        give(
          i,
          (k === "team"
            ? "Équipe " +
              group.map((x) => x.name).join(", ") +
              ". Majorité après discussion. " +
              (p.id === e.mole
                ? "Sabote le débat ! La vérité est " + answer + ". "
                : "")
            : "Contre " + [B, A][i] + " • ") + q,
          opts,
          0,
          k === "team" ? undefined : 1 - i,
        ),
      );
      break;
    }
    case "poll": {
      let question = draw(r, "polls", polls);
      group.forEach((p, i) =>
        give(
          i,
          question,
          group.map((x) => x.name),
        ),
      );
      break;
    }
    case "court":
      stat(a, "Procès");
      give(
        0,
        "Défends-toi 30 secondes. On t’accuse de trafic de cacahuètes.",
        [],
      );
      group
        .slice(1)
        .forEach((p, i) =>
          give(
            i + 1,
            A +
              " comparaît pour trafic de cacahuètes. Écoutez sa défense puis jugez.",
            ["Coupable", "Acquitté"],
          ),
        );
      break;
    case "choir":
      group.forEach((p, i) =>
        give(
          i,
          "Comptez ensemble jusqu’à " +
            group.length +
            ", chacun un nombre, sans fixer d’ordre. Deux voix à la fois ? Recommencez.",
          yes,
        ),
      );
  }
  deliver(r, t);
}
function article(r, t, level, title, text, source, push = true) {
  let e = r.event;
  push = push && t >= (r.nextHeadline || 0);
  if (push) r.nextHeadline = t + 22 * minute;
  r.paper.unshift({ at: t, level, title, text, source, id: e.id });
  for (let p of r.players)
    note(
      r,
      p,
      level === "Le corbeau"
        ? "Une ordure vient de réussir son coup."
        : title + " • Édition spéciale",
      "paper/" + e.id,
      t + 600000,
      push,
    );
}
function deliver(r, t) {
  let e = r.event,
    changed = false;
  for (let [id, m] of Object.entries(e.roles))
    if (!m.sent && m.at <= t) {
      m.sent = true;
      changed = true;
      note(
        r,
        r.players[id],
        "Viens voir. On a une connerie à te proposer.",
        "play/" + e.id,
        e.end,
      );
    }
  return changed;
}
function replace(r, i, t, text, options, peer) {
  let e = r.event,
    id = e.ids[i];
  if (e.answers[id] === null) return;
  e.roles[id] = { at: t, text, options, peer: e.ids[peer] };
  delete e.answers[id];
  deliver(r, t);
}
export function tick(r, t) {
  if (r.phase !== "live") return false;
  let e = r.event;
  if (!e) {
    if (t < r.next) return false;
    start(r, t);
    return true;
  }
  if (t >= e.end) {
    resolve(r, t, true);
    return true;
  }
  let changed = deliver(r, t),
    [a, b, c] = e.ids,
    [A, B, C] = e.ids.map((i) => r.players[i].name);
  if (!e.stage && t - e.begin >= 2 * minute) {
    e.stage = 1;
    changed = true;
    if (e.k === "swap") {
      do {
        e.real = draw(r, "words", words);
      } while (e.real === e.secret);
      replace(
        r,
        0,
        t,
        "Contre-ordre ! Fais répéter « " + e.real + " » à " + B + ".",
        yes,
        1,
      );
      replace(
        r,
        2,
        t,
        "Quel mot " + B + " t’a soufflé ?",
        shuffle(r, [e.real, e.secret, "Aucun"]),
        1,
      );
    }
  }
  if (e.k === "word" && t - e.begin >= 4 * minute && e.stage === 1) {
    e.stage = 2;
    changed = true;
    replace(
      r,
      1,
      t,
      "As-tu dit « " + e.secret + " » devant " + A + " ? La chasse est close.",
      ok,
    );
  }
  if (
    e.k === "spy" &&
    e.stage === 1 &&
    t - e.begin >= 3 * minute &&
    !(c in e.answers)
  ) {
    e.stage = 2;
    replace(
      r,
      2,
      t,
      "Le mot était « " + e.secret + " ». Qui l’a glissé ?",
      e.roles[c].options,
    );
    changed = true;
  }
  return changed;
}
export function act(r, p, x, t) {
  let e = r.event,
    m = e?.roles[p.id];
  check(
    r.phase === "live" &&
      e &&
      e.id === x.event &&
      m?.sent &&
      m.at === x.version &&
      t < e.end &&
      !(p.id in e.answers),
    "Bulletin clos ou déjà remis.",
  );
  let v = x.value;
  check(
    v === null ||
      (e.k === "top"
        ? Array.isArray(v) &&
          v.length === 5 &&
          new Set(v).size === 5 &&
          v.every((item) => m.options.includes(item))
        : m.options === "number"
          ? Number.isInteger(v) && v >= 0 && v <= 1e7
          : m.options.includes(v)),
  );
  e.answers[p.id] = v;
  if (e.k === "leak" && p.id === e.ids[1] && v === "Faire fuiter")
    article(
      r,
      t,
      "La rumeur",
      "Une langue se délie",
      "Un indice • " +
        e.roles[e.ids[0]].text.split(" ").slice(0, 3).join(" ") +
        "…",
      null,
      false,
    );
  if (
    e.ids.every((i) => i in e.answers || !e.roles[i].options.length) &&
    (e.k !== "word" || e.stage === 2) &&
    (e.k !== "swap" || e.stage)
  )
    resolve(r, t);
}
function majority(values) {
  let list = values.filter((x) => x != null),
    counts = [...new Set(list)]
      .map((v) => [v, list.filter((x) => x === v).length])
      .sort((a, b) => b[1] - a[1]);
  return counts[0]?.[1] > list.length / 2 ? counts[0][0] : undefined;
}
export function resolve(r, t, expired = false, skip = false) {
  let e = r.event,
    { ids, k, answers } = e,
    group = ids.map((i) => r.players[i]),
    [a, b, c] = group,
    [A, B, C] = group.map((p) => p.name);
  let values = ids.map((i) => answers[i]),
    [x, y, z] = values,
    winners = [],
    detail = "",
    betrayed,
    level = "L’affaire classée",
    headline = e.title;
  let vote = majority(values),
    won = x === yes[0];
  if (!skip)
    switch (k) {
      case "job":
      case "bluff":
      case "leak":
        if (won) winners = [a];
        detail = A + " • " + e.roles[a.id].text;
        if (k === "bluff" && won) stat(a, "Bluffs");
        if (k === "leak" && y === "Faire fuiter") stat(b, "Fuites");
        break;
      case "pair":
        if (won && y === yes[0]) winners = [a, b];
        detail = A + " et " + B + " • deux faux jetons pour le prix d’un.";
        break;
      case "rat":
        if (y === "Trahir en dévoilant le plan" && z === "Oui") {
          betrayed = a.id;
          winners = [b];
          stat(b, "Trahisons");
          stat(a, "Trahisons subies");
          headline = B + " retourne sa veste";
        } else if (y === "Fidèle" && won) winners = [a, b];
        detail =
          "Affaire du faux pouvoir de " +
          C +
          ". " +
          A +
          " et " +
          B +
          " ont joué avec le feu.";
        break;
      case "bet":
        if (won && z === ok[0]) winners = [a];
        if (
          (winners.length && y === "Ça passe") ||
          (x === "Raté" && z === ok[1] && y === "Ça casse")
        ) {
          winners.push(b);
          stat(b, "Paris justes");
        }
        detail = B + " pariait sur " + A + ". " + C + " tenait le registre.";
        break;
      case "word":
        if (won && y === ok[0]) {
          winners = [a];
          stat(b, "Pièges subis");
        }
        detail =
          A +
          " visait " +
          B +
          " avec « " +
          e.secret +
          " ». " +
          C +
          " avait le tuyau. " +
          (z === "Prévenir" ? "La cible a été prévenue." : "");
        break;
      case "swap":
        if (won && y === yes[0] && z === e.real && e.real) winners = group;
        detail =
          A +
          ", " +
          B +
          " et " +
          C +
          " • « " +
          e.secret +
          " » devait céder sa place à « " +
          (e.real || "…") +
          " ».";
        break;
      case "spy":
        if (z === A) {
          winners = [c];
          stat(c, "Enquêtes");
        } else if (z === B && won) winners = y === yes[0] ? [a, b] : [a];
        detail =
          A +
          " détenait le mot « " +
          e.secret +
          " ». " +
          B +
          " faisait diversion auprès de " +
          C +
          ".";
        break;
      case "poll":
        if (vote) {
          winners = group.filter((p) => p.name === vote);
          stat(winners[0], "Scrutins");
          headline = vote + " élu à la majorité absolue";
        }
        detail =
          e.roles[a.id].text +
          (vote ? " Verdict • " + vote + "." : " Pas de majorité.");
        break;
      case "court":
        if (vote === "Acquitté") {
          winners = [a];
          stat(a, "Acquittements");
        }
        detail = A + " • " + (vote || "vice de procédure") + ".";
        break;
      case "choir":
        if (vote === yes[0])
          winners = group.filter((p) => answers[p.id] === yes[0]);
        detail =
          "Le chœur des " +
          group.length +
          " • " +
          (vote || "résultat contesté") +
          ".";
        break;
      case "top": {
        let scores = values.map(
          (v) => v?.filter((item, i) => e.key[i] === item).length || 0,
        );
        let best = Math.max(...scores);
        if (best) winners = group.filter((_, i) => scores[i] === best);
        detail =
          e.question +
          " " +
          e.key.join(" › ") +
          ". Meilleur score • " +
          best +
          "/5.";
        for (let p of winners) stat(p, "Lumières");
        break;
      }
      case "duel":
      case "guess":
      case "team": {
        if (k === "team") {
          let mole = r.players[e.mole];
          if (vote === e.answer)
            winners = group.filter((p) => p !== mole && answers[p.id] != null);
          else if (mole && vote && answers[mole.id] === vote) {
            winners = [mole];
            stat(mole, "Sabotages");
          }
          detail =
            (mole
              ? "Saboteur • " + mole.name + ". "
              : "Équipe sans traître. ") +
            (vote ? "Choix • " + vote + ". " : "Pas de majorité. ");
        } else if (k === "guess")
          winners = group.filter((p) => answers[p.id] === e.answer);
        else if (x != null && y != null) {
          let delta = values.map((v) => Math.abs(v - e.answer));
          winners = group.filter((_, i) => delta[i] === Math.min(...delta));
        }
        detail += e.question + " → " + e.answer + ".";
        for (let p of winners) stat(p, "Lumières");
        break;
      }
    }
  let success = !!winners.length;
  if (skip) detail = "Rideau sur cette affaire.";
  else if (success && ["job", "bluff", "pair"].includes(k)) {
    level = draw(r, "levels", [
      "Le flagrant délit",
      "Le scandale",
      "Le corbeau",
    ]);
    if (a.stats.Réussites && rand(r) < 0.35) level = "La récidive";
    if (level === "Le corbeau") {
      headline = "Un coup a réussi";
      detail = "La rédaction protège ses sources.";
    }
    if (level === "Le scandale") {
      headline = "Pris la main dans le sac";
      detail =
        group.map((p) => p.name).join(" et ") +
        " compromis. Le reste est sous scellés.";
    }
    if (level === "La récidive") {
      headline = A + " remet ça";
      detail = "Déjà " + (a.stats.Réussites + 1) + " coups réussis.";
    }
  }
  if (success && !["Le corbeau", "Le scandale", "La récidive"].includes(level))
    detail += " Bravo à " + winners.map((p) => p.name).join(", ") + ".";
  if (!success && !skip)
    detail += expired ? " Le temps est passé. Votre chance aussi." : " Même en trichant, c’était trop dur.";
  if (!skip && success && t >= r.toast) {
    detail +=
      " " +
      draw(r, "cheers", [
        "Un toast au culot ? Même à l’eau.",
        "Une gorgée facultative ou un « Chapeau ! »",
        "Levez un verre ou un sourcil.",
        "À leur santé, si le cœur vous en dit.",
      ]);
    r.toast = t + 25 * minute;
  }
  for (let p of group) {
    if (winners.includes(p)) stat(p, "Réussites");
    if (!skip && e.roles[p.id].sent)
      p.log.unshift({
        title: e.title,
        at: t,
        result: winners.includes(p)
          ? "Distinction"
          : answers[p.id] == null
            ? "Sans suite"
            : "Affaire close",
      });
    for (let n of p.notes) if (n.link === "play/" + e.id) n.read = true;
  }
  r.history.push({
    k,
    ids,
    betrayed,
    traitor: betrayed != null ? b.id : undefined,
    winners: winners.map((p) => p.id),
    at: t,
  });
  if (!skip)
    article(
      r,
      t,
      level,
      headline,
      detail + " " + draw(r, "tails", tails),
      e.source,
      success || !catalog[k][2],
    );
  r.event = null;
  r.next = t + [10, 5, 2][r.pace] * minute * (0.75 + rand(r) * 0.5);
}
export function title(p) {
  let s = p.stats;
  return (
    [
      ["Trahisons", "Judas d’or"],
      ["Sabotages", "Génie du mal"],
      ["Trahisons subies", "Dindon de la farce"],
      ["Paris justes", "Oracle du zinc"],
      ["Enquêtes", "Fin limier"],
      ["Fuites", "Robinet municipal"],
      ["Acquittements", "Sainte Nitouche"],
      ["Scrutins", "Grande gueule de la République"],
      ["Bluffs", "Baratineur en chef"],
      ["Lumières", "Prix Nobel du comptoir"],
      ["Pièges subis", "Pigeon voyageur"],
      ["Alliances", "Complice de circonstance"],
      ["Réussites", "Ordure d’honneur"],
    ].find(([k]) => s[k])?.[1] || "Individu présumé fréquentable"
  );
}
export function view(r, p, t) {
  let { code, cap, phase, pace, paper, event: e } = r,
    m = e?.roles[p.id];
  return {
    code,
    cap,
    phase,
    pace,
    paper,
    now: t,
    me: p.id,
    players: r.players.map(({ id, name, avatar }) => ({ id, name, avatar })),
    stats: p.stats,
    log: p.log,
    title: title(p),
    silent: p.silent,
    away: p.away,
    muted: p.muted,
    blocked: p.blocked,
    subscribed: !!p.sub,
    notes: p.notes.filter((n) => !n.read && n.until > t),
    messages: r.messages.filter((m) => m.from === p.id || m.to === p.id),
    active: p.id === 0 ? e?.id : undefined,
    task: m?.sent
      ? {
          id: e.id,
          title:
            e.k === "rat" && p.id !== e.ids[1]
              ? "Le Complot"
              : e.k === "leak" && p.id === e.ids[0]
                ? "Service discret"
                : e.title,
          family:
            e.k === "rat" && p.id !== e.ids[1]
              ? "Alliance"
              : e.k === "leak" && p.id === e.ids[0]
                ? "Mission"
                : e.family,
          end: e.end,
          text: m.text,
          version: m.at,
          peer: m.peer,
          rank: e.k === "top",
          options: m.options,
          done: p.id in e.answers,
        }
      : null,
  };
}
