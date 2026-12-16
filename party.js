import * as old from "./engine.js";
import { check, note } from "./room.js";
import { quiz, ranks } from "./content.js";
import { stems, records, oddities, quips, replies } from "./writing.js";
export const groups = ["Jeux", "Culture", "Créations", "Missions", "Combines"];
export const weights = [35, 20, 15, 20, 10];
const names = {
  sans: "Sans décence",
  myth: "Le Mythomane",
  sheep: "Le Mouton noir",
  sabot: "Le Saboteur",
  tele: "La Télépathie",
  price: "Le Juste Prix",
  five: "Top 5",
  pire: "Le Pire du pire",
  weak: "Le Maillon faible",
  judas: "Le Judas",
  phone: "Le Téléphone arabe",
  reflex: "Le Réflexe",
  story: "Le Cadavre exquis",
  trial: "Le Procès d’intention",
  bid: "Le Surenchérisseur",
  sell: "Le Marchand de merde",
  slogan: "Le Slogan de l’enfer",
  caption: "Sans contexte",
  last: "Les Derniers mots",
  dialog: "Le Dialogue de sourds",
  double: "Le Double trou",
  film: "Le Détournement",
  sms: "Le Texto de trop",
};
const pools = [
  [
    "sheep",
    "sabot",
    "tele",
    "weak",
    "phone",
    "reflex",
    "story",
    "trial",
    "bid",
  ],
  ["myth", "price", "five"],
  Object.keys(stems),
  ["job", "bluff", "word", "spy", "bet"],
  ["judas", "pair", "rat", "swap", "leak"],
];
export const catalog = {
  ...Object.fromEntries(
    Object.entries(names).map(([k, name]) => [
      k,
      [name, groups[pools.findIndex((a) => a.includes(k))], 0],
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(old.catalog).filter(
      ([k]) => !["top", "team", "duel"].includes(k),
    ),
  ),
};
const random = (r) =>
  (r.seed = (Math.imul(r.seed, 1664525) + 1013904223) >>> 0) / 4294967296;
function mix(r, list) {
  let a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(random(r) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function bag(r, k, arr) {
  let bags = (r.bags ??= {});
  if (!bags[k]?.length) bags[k] = mix(r, arr);
  return bags[k].pop();
}
export function norm(v) {
  return String(v)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/^(la |le |les |une? |l['’])/, "")
    .replace(/[^a-z0-9]/g, "");
}
function same(a, b) {
  let x = norm(a),
    y = norm(b);
  if (x === y) return true;
  if (Math.min(x.length, y.length) < 4) return false;
  if (x.length === y.length)
    return [...x].filter((c, i) => c !== y[i]).length === 1;
  if (x.length < y.length) [x, y] = [y, x];
  return [...x].some((_, i) => x.slice(0, i) + x.slice(i + 1) === y);
}
const label = (r, i) => r.players[i].name;
const list = (r, ids) => ids.map((i) => label(r, i)).join(", ");
const stat = (p, k) => (p.stats[k] = (p.stats[k] || 0) + 1);
const active = (r) => r.players.filter((p) => !p.away);
function choose(r) {
  let all = active(r),
    w = r.weights || weights;
  let eligible = pools.map((a, i) =>
    a.filter(
      (k) =>
        Math.max(catalog[k][2] || 3, ["double", "sabot"].includes(k) ? 4 : 1) <=
        all.length,
    ),
  );
  let scores = w.map((n, i) => (eligible[i].length ? n : 0)),
    sum = scores.reduce((a, b) => a + b, 0);
  if (!sum) return;
  const draws = (r.draws || []).slice(r.resetAt || 0);
  let adjusted = scores.map((n, j) => {
    if (!n || (r.side && j >= 3)) return 0;
    let diff =
      ((draws.length + 1) * n) / sum -
      draws.filter((d) => d.group === j).length;
    return n * Math.exp(Math.min(4, Math.max(-4, diff * 1.35)));
  });
  let total = adjusted.reduce((a, b) => a + b, 0);
  if (!total) return;
  let n = random(r) * total,
    i = adjusted.findIndex((v) => (n -= v) < 0);
  let options = eligible[i].filter(
    (k) => !(r.draws || []).slice(-5).some((d) => d.k === k),
  );
  if (!options.length)
    options = eligible[i].filter((k) => k !== r.draws?.at(-1)?.k);
  if (!options.length) options = eligible[i];
  if (i === 2 && options.includes("sans"))
    options = options.concat(Array(6).fill("sans"));
  return mix(r, options)[0];
}
const stakes = [
  "Le gagnant porte un toast à la pire excuse.",
  "Le gagnant donne un nom au groupe de ce soir.",
  "Le gagnant invente le titre de la soirée.",
  "Le gagnant lève son verre ou reçoit une ovation ridicule.",
  "Un toast ou une gorgée symbolique en l’honneur du gagnant.",
  "Le gagnant choisit la prochaine chanson.",
  "Le gagnant fait son discours de rupture avec la dignité.",
  "Au gagnant de choisir un complice pour son salut de scène.",
];
function stake(r) {
  return bag(r, "stakes", stakes);
}
function phase(r, t, stage, seconds) {
  const e = r.event;
  e.stage = stage;
  e.end = t + seconds * 1000;
  e.version = (e.version || 0) + 1;
  e.roles = {};
  e.answers = {};
}
function give(r, i, text, options, role = "À toi", extra = {}) {
  let e = r.event;
  e.roles[i] = { text, options, sent: true, at: e.version, role, ...extra };
}
function everyone(r, ...args) {
  for (let i of r.event.ids) give(r, i, ...args);
}
function notify(r, t) {
  const e = r.event;
  for (let i of Object.keys(e.roles)) {
    let p = r.players[i];
    for (let n of p.notes) if (n.link === "play/" + e.id) n.read = true;
    note(
      r,
      p,
      e.stage === "vote"
        ? "Vote ouvert. Les auteurs se planquent."
        : e.stage === "open"
          ? "À table ! " + e.title
          : "À toi de jouer. Ça sent le piège.",
      "play/" + e.id,
      e.end,
      e.version === 1 || e.stage === "vote" || e.k === "phone" || e.k === "bid",
    );
  }
}
function question(r) {
  let e = r.event;
  let [q, a, source] = bag(
    r,
    "flash",
    quiz.filter((x) => typeof x[1] === "string"),
  );
  let o = mix(r, [
    a,
    ...mix(
      r,
      new Set(
        quiz.filter((x) => x[2] === source && x[1] !== a).map((x) => x[1]),
      ),
    ).slice(0, 3),
  ]);
  Object.assign(e, { q, a, source, options: o });
  return o;
}
const stories = [
  [
    "À la sortie de la messe,",
    "une personne célèbre",
    "un geste regrettable au passé",
    "un lieu commençant par « dans »",
    "une excuse entre guillemets",
  ],
  [
    "Le premier soir de leur lune de miel,",
    "un personnage",
    "une action au passé",
    "un complément commençant par « avec »",
    "une réplique scandaleuse",
  ],
];
function turn(r, t) {
  let e = r.event,
    i = e.ids[e.chain.length];
  phase(r, t, "relay", 24);
  give(
    r,
    i,
    e.chain.at(-1)?.line || e.first,
    "text",
    bag(r, "twist", [
      "Transforme ça en scandale sexuel.",
      "Fais porter le chapeau à un homme politique.",
      "Donne une version pour la grand-mère.",
      "Remplace un détail par un mensonge énorme.",
      "Rends cette phrase indécemment bourgeoise.",
      "Transforme ça en titre de fait divers.",
    ]),
  );
}
function auction(r, t) {
  let e = r.event;
  phase(r, t, "auction", 22);
  give(
    r,
    e.turn,
    e.q +
      " • " +
      (e.bid
        ? label(r, e.bidder) + " promet " + e.bid + ". Monte ou défie."
        : "Combien peux-tu en citer en 30 secondes ?"),
    Array.from({ length: Math.min(4, 20 - e.bid) }, (_, i) =>
      String(e.bid + i + 1),
    ).concat(e.bid ? ["Chiche !"] : []),
    "Mise orale",
  );
}
function rapid(r, t) {
  let e = r.event;
  phase(r, t, "speed", 16);
  let o = question(r);
  everyone(
    r,
    e.q,
    o,
    "Manche " +
      (e.round + 1) +
      " · " +
      (e.bonus ? "Double ou rien" : "1 point"),
  );
}
function batch(r, t, k) {
  let pool = mix(r, active(r)).sort((a, b) => (a.duels || 0) - (b.duels || 0));
  if (k === "trial" && r.afterJudas != null) {
    pool.sort(
      (a, b) => Number(b.id === r.afterJudas) - Number(a.id === r.afterJudas),
    );
    delete r.afterJudas;
  }
  if (r.practice) pool.sort((a, b) => Number(b.id === 0) - Number(a.id === 0));
  let two = ["tele", "judas", "bid"].includes(k);
  if (k === "judas" && !r.practice && random(r) < 0.35) {
    let h = r.history
      .slice()
      .reverse()
      .find(
        (x) =>
          x.betrayed != null &&
          pool.some((p) => p.id === x.traitor) &&
          pool.some((p) => p.id === x.betrayed),
      );
    if (h)
      pool.sort(
        (a, b) =>
          Number(h.ids.slice(0, 2).includes(b.id)) -
          Number(h.ids.slice(0, 2).includes(a.id)),
      );
  }
  let ids = pool
    .slice(0, two ? 2 : k === "phone" ? Math.min(6, pool.length) : undefined)
    .map((p) => p.id);
  if (two || k === "phone")
    for (let i of ids) r.players[i].duels = (r.players[i].duels || 0) + 1;
  let [a, b] = ids;
  const e = (r.event = {
    modern: true,
    id: ++r.round,
    k,
    ids,
    title: names[k],
    begin: t,
    stake: stake(r),
    scores: {},
    played: [],
    chain: [],
    lines: [],
    variant: "classique",
  });
  phase(r, t, "open", 60);
  if (stems[k]) {
    e.prompt = bag(r, k, stems[k]);
    if (k === "double") {
      e.pairs = [];
      for (let n = 0; n < ids.length; n += 2)
        e.pairs.push([ids[n], ids[(n + 1) % ids.length]]);
      ids.forEach((i, n) =>
        give(
          r,
          i,
          e.prompt,
          "text",
          n % 2 ? "Complète le deuxième trou" : "Complète le premier trou",
        ),
      );
    } else
      everyone(
        r,
        e.prompt,
        k === "sell" ? "long" : "text",
        {
          sell: "Vends ça en deux phrases",
          caption: "Légende le dessin",
          sms: "Finis le texto",
          slogan: "Trouve le slogan",
        }[k] || "Écris la chute",
      );
    if (k === "caption") e.art = "cover";
    if (k !== "double" && random(r) < 0.22) {
      e.variant = "truquée";
      e.rig = a;
      e.roles[a].secret =
        "Glisse « notaire » dans ta réponse pour gagner un badge secret.";
    }
  } else
    switch (k) {
      case "myth": {
        let [q, answer, idx, decoys] = bag(r, k, oddities);
        Object.assign(e, { q, a: answer, source: records[idx][2], decoys });
        everyone(
          r,
          q,
          "text",
          "Invente une réponse crédible. Puis retrouve la vraie.",
        );
        break;
      }
      case "sheep": {
        let [word, other] = bag(r, k, [
          ["confession", "aveu"],
          ["mariage", "divorce"],
          ["séminaire", "secte"],
          ["banquier", "usurier"],
          ["héritage", "testament"],
          ["orgasme", "éternuement"],
          ["casino", "Bourse"],
          ["soutane", "peignoir"],
        ]);
        e.spies = mix(r, ids).slice(
          0,
          ids.length >= 7 && random(r) < 0.35 ? 2 : 1,
        );
        e.word = word;
        e.near = random(r) < 0.35 ? other : null;
        for (let i of ids)
          give(
            r,
            i,
            e.spies.includes(i)
              ? e.near
                ? "Ton mot • " + other
                : "Tu ignores le mot. Improvise."
              : "Ton mot • " + word,
            "text",
            "Donne un indice sans citer le mot. Puis démasque " +
              (e.spies.length === 2 ? "les deux intrus." : "l’intrus."),
          );
        break;
      }
      case "sabot": {
        let o = question(r);
        e.teams = [ids.filter((_, n) => !(n % 2)), ids.filter((_, n) => n % 2)];
        if (random(r) < 0.55) e.mole = mix(r, ids)[0];
        e.teams.forEach((team, j) =>
          team.forEach((i) =>
            give(
              r,
              i,
              e.q,
              o,
              (j ? "Les rats" : "Les crevards") +
                " • " +
                list(r, team) +
                ". Discutez puis votez. Le meilleur taux de bonnes réponses gagne.",
              i === e.mole
                ? {
                    secret:
                      "Sabote le débat. La bonne réponse est " +
                      e.a +
                      ". Fais perdre ton camp.",
                  }
                : {},
            ),
          ),
        );
        break;
      }
      case "tele":
        everyone(
          r,
          bag(r, k, [
            "Pour ruiner un mariage, j’apporte…",
            "Le prénom qui ferait un excellent nom de chien…",
            "Un truc qu’on cache avant la visite de ses parents…",
            "Le pire endroit pour déclarer sa flamme…",
            "Au lit, je redoute surtout…",
          ]),
          "text",
          "Même réponse sans se parler. Vous gagnez ensemble.",
        );
        break;
      case "price": {
        let [q, answer, source, art] = bag(r, k, records);
        Object.assign(e, { q, a: answer, source, art });
        everyone(r, q, "number", "Au plus près, décimales acceptées");
        if (random(r) < 0.18) {
          e.variant = "truquée";
          e.roles[b].secret =
            "Un pote a vendu la mèche. La réponse commence par " +
            String(answer)[0] +
            ".";
        }
        break;
      }
      case "five": {
        let [q, key, , source] = bag(r, k, ranks);
        Object.assign(e, { q, key, source });
        everyone(
          r,
          q,
          "list",
          "1 point par bonne réponse, +2 pour l’ordre parfait",
        );
        break;
      }
      case "weak":
        e.round = 0;
        rapid(r, t);
        break;
      case "judas":
        for (let i of ids)
          give(
            r,
            i,
            "Deux fidèles gagnent ensemble. Un seul traître rafle tout. Deux traîtres repartent à poil.",
            ["Coopérer", "Trahir"],
            "Décide en secret avec " + label(r, i === a ? b : a),
            { peer: i === a ? b : a },
          );
        break;
      case "phone":
        e.first = bag(r, k, [
          "La chorale a vidé le minibar du curé.",
          "Le marié a facturé sa nuit de noces en heures sup.",
          "La grand-mère a vendu le caveau pour partir à Ibiza.",
          "Le chien a hérité du château et des dettes de jeu.",
        ]);
        turn(r, t);
        break;
      case "reflex":
        everyone(
          r,
          "Touche seulement quand tu lis « VAS-Y ». Méfie-toi des faux départs.",
          "reaction",
          "Le plus rapide gagne",
        );
        break;
      case "story": {
        e.model = bag(r, k, stories);
        ids.forEach((i, n) =>
          give(
            r,
            i,
            e.model[0],
            "text",
            "Écris seulement " + e.model[1 + (n % 4)],
          ),
        );
        break;
      }
      case "trial": {
        let [q, ...answers] = bag(r, k, [
          [
            "vendrait son âme pour…",
            "une place de parking",
            "un héritage",
            "un SMS de son ex",
            "la fibre",
          ],
          [
            "se ferait virer le premier jour pour…",
            "avoir vendu la boîte",
            "un mail à tous",
            "une sieste crapuleuse",
            "excès de franchise",
          ],
          [
            "fonderait une secte pour…",
            "ne plus payer de loyer",
            "choisir la musique",
            "avoir enfin raison",
            "le sexe",
          ],
        ]);
        ids.forEach((i) =>
          give(
            r,
            i,
            label(r, a) + " " + q,
            answers,
            i === a ? "Devine le choix de tes potes" : "Vote en douce",
          ),
        );
        break;
      }
      case "bid":
        e.turn = a;
        e.bid = 0;
        e.q = bag(r, k, [
          "Fromages français",
          "Capitales européennes",
          "Films avec un animal dans le titre",
          "Clubs de foot français",
          "Expressions pour dire « faire l’amour »",
          "Chansons avec un prénom dans le titre",
        ]);
        auction(r, t);
        break;
    }
  notify(r, t);
}
function score(e, i, v = 1) {
  e.scores[i] = (e.scores[i] || 0) + v;
}
function finish(r, t, skip = false) {
  const e = r.event;
  if (e.variant === "truquée" && e.k === "price")
    e.lines.push("Indice vendu en douce à " + label(r, e.ids[1]) + ".");
  let best = Math.max(0, ...Object.values(e.scores));
  let winners = e.ids.filter((i) => best && e.scores[i] === best);
  let losers = e.ids.filter(
    (i) => e.played.includes(i) && !winners.includes(i),
  );
  const headline = winners.length
    ? list(r, winners) + (winners.length > 1 ? " gagnent" : " gagne")
    : "Personne ne gagne";
  const punch =
    e.betrayed != null
      ? "Même Judas avait un tarif."
      : winners.length === 2 && e.k !== "judas"
        ? "Deux génies. Une seule cellule."
        : bag(r, "quips", quips);
  let result = {
    id: e.id,
    winners,
    title: e.title,
    at: t,
    headline,
    losers: list(r, losers),
    stake: e.stake,
    lines: e.lines,
    punch,
    source: e.source,
    references: e.references,
    variant: e.variant,
  };
  for (let i of e.ids) {
    let p = r.players[i];
    for (let n of p.notes) if (n.link === "play/" + e.id) n.read = true;
    if (skip) continue;
    if (winners.includes(i)) stat(p, "Réussites");
    p.log.unshift({
      title: e.title,
      at: t,
      result: winners.includes(i)
        ? "Gagné"
        : losers.includes(i)
          ? "Perdu"
          : "Passé",
    });
    p.result = result;
  }
  if (!skip) {
    r.paper.unshift({
      at: t,
      level: "Le déballage",
      title: e.title + " • " + headline,
      text: e.lines.join(" · ") + " " + punch,
      id: e.id,
      source: e.source,
    });
    for (let p of r.players)
      note(
        r,
        p,
        "Va falloir assumer. Les résultats sont tombés.",
        "paper/" + e.id,
        t + 600000,
        false,
      );
  }
  r.history.push({
    k: e.k,
    ids: e.ids,
    winners,
    at: t,
    traitor: e.traitor,
    betrayed: e.betrayed,
  });
  r.event = null;
  r.next = t + [13, 7, 3][r.pace] * 60000 * (0.8 + random(r) * 0.4);
  if (
    !skip &&
    e.betrayed != null &&
    !r.practice &&
    random(r) < 0.35 &&
    !r.weights
  )
    r.afterJudas = e.traitor;
}
function voting(r, t) {
  const e = r.event,
    { ids, k, answers: x } = e;
  e.writing = x;
  let proposed = [];
  if (k === "double") {
    for (let [a, b] of e.pairs)
      if (x[a] && x[b])
        proposed.push({
          by: [a, b],
          text: e.prompt.replace("%1", () => x[a]).replace("%2", () => x[b]),
        });
  } else {
    for (let i of ids)
      if (x[i]) {
        if (k === "myth" && norm(x[i]) === norm(e.a)) continue;
        let text =
          k === "myth"
            ? x[i]
            : k === "sell"
              ? e.prompt + " — " + x[i]
              : e.prompt.replace("%", () => x[i]);
        let dup = proposed.find((p) => norm(p.text) === norm(text));
        if (dup) dup.by.push(i);
        else proposed.push({ by: [i], text });
      }
  }
  if (k === "myth") proposed.push({ by: [], text: e.a });
  if (!proposed.length) {
    e.lines.push("Personne n’a osé finir la phrase.");
    return finish(r, t);
  }
  e.choices = mix(r, proposed);
  if (e.variant === "classique" && random(r) < 0.17 && proposed.length > 2) {
    e.variant = "pourrie";
    e.doubleVote = mix(r, ids)[0];
  }
  phase(r, t, "vote", 45);
  for (let i of ids) {
    let options = mix(
      r,
      e.choices.flatMap((p, j) => (p.by.includes(i) ? [] : [String(j)])),
    );
    if (options.length)
      give(
        r,
        i,
        k === "myth" ? e.q : "Laquelle mérite de finir dans la Gazette ?",
        options,
        k === "myth" ? "Trouve la vérité" : "Vote anonyme",
        {
          labels: options.map((j) => e.choices[j].text),
          secret:
            e.doubleVote === i
              ? "Coup de théâtre. Ta voix compte double. Garde ça pour toi."
              : undefined,
        },
      );
  }
  if (!Object.keys(e.roles).length) {
    e.lines.push("Pas de vote possible. " + proposed[0].text);
    return finish(r, t);
  }
  notify(r, t);
}
function progress(r, t) {
  let e = r.event,
    { ids, k, stage, answers: x, lines } = e,
    [a, b] = ids;
  let valid = ids.filter((i) => x[i] != null);
  const name = (i) => label(r, i);
  if (stage === "open" && (stems[k] || k === "myth")) return voting(r, t);
  if (stage === "vote" && e.choices) {
    if (e.doubleVote != null && valid.includes(e.doubleVote))
      lines.push("Vote double en douce • " + name(e.doubleVote));
    let ranking = e.choices
      .map((p, j) => {
        let votes = valid.filter((i) => x[i] === String(j));
        if (votes.includes(e.doubleVote)) votes.push(e.doubleVote);
        if (p.by.length)
          for (let i of p.by) {
            score(e, i, votes.length);
            if (k === "myth" && votes.length) stat(r.players[i], "Bluffs");
          }
        else for (let i of votes) score(e, i, 1);
        return { n: votes.length, text: p.text, by: p.by };
      })
      .sort((u, v) => v.n - u.n);
    if (k === "myth")
      lines.push(
        "Vérité • " + e.a + " · 1 point par dupe et par bonne réponse.",
      );
    for (let p of ranking)
      lines.push(
        p.n +
          " voix · " +
          (p.by.length ? list(r, p.by) : "La vérité") +
          " — " +
          p.text,
      );
    if (e.rig != null && norm(e.writing[e.rig]).includes("notaire")) {
      stat(r.players[e.rig], "Complicités");
      lines.push("Mot en douce placé par " + name(e.rig) + " • notaire.");
    }
  } else if (k === "sheep") {
    if (stage === "open") {
      if (!valid.length) return finish(r, t);
      e.clues = valid.map((i) => name(i) + " • " + x[i]);
      phase(r, t, "vote", 40);
      for (let i of ids)
        give(
          r,
          i,
          "Qui bluffe ?",
          ids.filter((j) => j !== i).map(name),
          "Désigne " +
            e.spies.length +
            (e.spies.length > 1 ? " intrus" : " intrus"),
          { count: e.spies.length, hints: e.clues },
        );
      return notify(r, t);
    }
    let counts = ids
      .map((i) => [i, valid.filter((j) => x[j].includes(name(i))).length])
      .sort((a, b) => b[1] - a[1]);
    let suspects = counts.slice(0, e.spies.length);
    let caught =
      valid.length &&
      suspects.every(([i, n]) => n && e.spies.includes(i)) &&
      suspects.at(-1)[1] > counts[e.spies.length][1];
    for (let i of valid)
      if (e.spies.includes(i) !== Boolean(caught)) score(e, i);
    lines.push(
      "Mot • " +
        e.word +
        (e.near ? " contre " + e.near : "") +
        " · Intrus • " +
        list(r, e.spies),
      caught ? "Démasqués !" : "Le doute profite au bluff.",
      ...counts.map(([i, n]) => name(i) + " · " + n + " voix"),
    );
  } else if (k === "sabot") {
    let rates = e.teams.map(
      (team) => team.filter((i) => x[i] === e.a).length / team.length,
    );
    let m = e.mole;
    for (let j = 0; j < 2; j++) {
      let team = e.teams[j];
      lines.push(
        (j ? "Rats" : "Crevards") +
          " • " +
          Math.round(rates[j] * 100) +
          " % · " +
          list(r, team),
      );
      for (let i of team)
        if (
          x[i] != null &&
          rates[i === m ? 1 - j : j] > rates[i === m ? j : 1 - j]
        ) {
          score(e, i);
          if (i === m) stat(r.players[i], "Sabotages");
        }
    }
    lines.push(
      e.q + " → " + e.a,
      m != null
        ? "La taupe • " + name(m)
        : "Aucun saboteur. Vous avez fait ça tout seuls.",
    );
  } else if (k === "tele") {
    let win = false;
    if (stage === "open") {
      lines.push(...valid.map((i) => name(i) + " • " + x[i]));
      if (valid.length === 2 && norm(x[a]) !== norm(x[b])) {
        phase(r, t, "agree", 25);
        everyone(
          r,
          lines.join(" / "),
          ["Même idée", "Rien à voir"],
          "Il faut deux oui pour gagner.",
        );
        return notify(r, t);
      }
      win = valid.length === 2;
    } else win = ids.every((i) => x[i] === "Même idée");
    if (win) ids.forEach((i) => score(e, i));
    lines.push(
      win ? "Vos cerveaux se touchent." : "Deux solitudes, un seul canapé.",
    );
  } else if (k === "price" || k === "reflex") {
    let rows = valid
      .map((i) => [
        i,
        k === "price" ? Math.round(Math.abs(e.a - x[i]) * 100) / 100 : x[i],
      ])
      .sort((a, b) => a[1] - b[1]);
    if (k === "price") lines.push(e.q + " → " + e.a.toLocaleString("fr-FR"));
    let best = rows.find((row) => row[1] >= 0)?.[1];
    for (let [i, d] of rows) {
      if (best === d) score(e, i);
      lines.push(
        name(i) +
          " • " +
          (k === "price"
            ? x[i] + " · écart " + d
            : d < 0
              ? "Faux départ"
              : d + " ms"),
      );
    }
  } else if (k === "five") {
    lines.push("Le vrai Top 5", ...e.key.map((v, i) => i + 1 + ". " + v));
    for (let i of valid) {
      const used = new Set();
      let hits = x[i].map((v) => {
        let z = norm(v);
        let item =
          {
            earth: "Terre",
            gaia: "Terre",
            saturn: "Saturne",
            mercury: "Mercure",
            hydrogene: "H",
            helium: "He",
            lithium: "Li",
            beryllium: "Be",
            bore: "B",
          }[z] || v;
        let j = e.key.findIndex((a) => same(a, item));
        if (j < 0 || used.has(j)) return -1;
        used.add(j);
        return j;
      });
      let pts = used.size + (hits.every((h, n) => n === h) ? 2 : 0);
      score(e, i, pts);
      lines.push(name(i) + " • " + pts + " pts · " + x[i].join(", "));
    }
  } else if (k === "weak") {
    let good = valid.filter((i) => x[i] === e.a);
    for (let i of good) score(e, i, e.bonus ? 2 : 1);
    (e.references ??= []).push(e.source);
    lines.push(
      e.q +
        " → " +
        e.a +
        " · " +
        good.length +
        " bonnes réponses sur " +
        ids.length,
    );
    e.bonus = good.length * 2 < ids.length;
    if (++e.round < 3 && valid.length) {
      rapid(r, t);
      for (let i of ids)
        e.roles[i].hints = [
          lines.at(-1).split(" · http")[0],
          "Ton score • " + (e.scores[i] || 0) + " pts",
        ];
      return notify(r, t);
    }
    for (let i of e.played)
      lines.push(name(i) + " • " + (e.scores[i] || 0) + " pts");
  } else if (k === "judas") {
    lines.push(...ids.map((i) => name(i) + " • " + (x[i] || "Absent")));
    if (valid.length === 2) {
      for (let i of ids) if (x[i] === "Trahir") stat(r.players[i], "Trahisons");
      if (x[a] === x[b]) {
        if (x[a] === "Coopérer") ids.forEach((i) => score(e, i));
        lines.push(
          x[a] === "Coopérer"
            ? "Deux fidèles, deux gagnants."
            : "Deux couteaux, aucun dos disponible.",
        );
      } else {
        e.traitor = x[a] === "Trahir" ? a : b;
        e.betrayed = e.traitor === a ? b : a;
        score(e, e.traitor);
        stat(r.players[e.betrayed], "Trahisons subies");
        lines.push("La confiance a coûté cher à " + name(e.betrayed) + ".");
      }
    }
  } else if (k === "phone") {
    let i = ids[e.chain.length];
    e.chain.push({
      i,
      line: x[i] || e.chain.at(-1)?.line || e.first,
      passed: !x[i],
    });
    if (x[i]) score(e, i);
    if (e.chain.length < ids.length && t - e.begin < 160000) {
      turn(r, t);
      return notify(r, t);
    }
    lines.push(
      "Au départ • " + e.first,
      ...e.chain.map(
        (c) => name(c.i) + " • " + (c.passed ? "a passé" : c.line),
      ),
    );
  } else if (k === "story") {
    for (let j = 0; j < ids.length; j += 4) {
      let part = ids.slice(j, j + 4);
      let defaults = [
        "quelqu’un",
        "a perdu son pantalon",
        "dans le noir",
        "« C’était déjà comme ça. »",
      ];
      lines.push(
        e.model[0] +
          " " +
          defaults.map((fallback, n) => x[part[n]] || fallback).join(" ") +
          ".",
      );
    }
    valid.forEach((i) => score(e, i));
    lines.push("Victoire commune pour les auteurs. À lire à voix haute.");
  } else if (k === "trial") {
    let counts = e.roles[a].options
      .map((o) => [o, valid.filter((i) => i !== a && x[i] === o).length])
      .sort((p, q) => q[1] - p[1]);
    let found = x[a] && counts[0][1] > counts[1][1] && counts[0][0] === x[a];
    if (found) score(e, a);
    else if (x[a] && counts[0][1] > counts[1][1])
      valid.filter((i) => i !== a).forEach((i) => score(e, i));
    lines.push(
      e.roles[a].text,
      name(a) + " avait prédit • " + (x[a] || "aucun choix"),
      ...counts.map(([v, n]) => v + " · " + n + " voix"),
    );
  } else if (k === "bid") {
    if (stage === "auction") {
      let v = x[e.turn];
      if (v && v !== "Chiche !") {
        e.bid = Number(v);
        e.bidder = e.turn;
        e.turn = e.turn === a ? b : a;
        lines.push(name(e.bidder) + " annonce " + v);
        if (e.bid < 20 && lines.length < 6) {
          auction(r, t);
          return notify(r, t);
        }
      }
      if (e.bid) {
        phase(r, t, "proof", 30);
        give(
          r,
          e.turn,
          name(e.bidder) +
            " doit citer " +
            e.bid +
            " éléments en 30 s. " +
            e.q +
            ".",
          ["Pari tenu", "Raté"],
          "Écoute, compte et tranche.",
        );
        give(
          r,
          e.bidder,
          e.q + " • Cites-en " + e.bid + " à voix haute.",
          r.practice ? ["Pari tenu", "Raté"] : [],
          "Le temps tourne !",
        );
        return notify(r, t);
      }
    } else {
      let verdict = x[r.practice ? e.bidder : e.turn];
      if (verdict) {
        score(e, verdict === "Pari tenu" ? e.bidder : e.turn);
        lines.push(e.q + " • " + verdict);
      }
    }
  }
  if (!lines.length) lines.push("Pas assez de réponses pour trancher.");
  finish(r, t);
}
function validate(e, m, v) {
  if (v === null) return null;
  let o = m.options;
  if (m.count) {
    check(
      Array.isArray(v) &&
        v.length === m.count &&
        new Set(v).size === v.length &&
        v.every((s) => o.includes(s)),
    );
  } else if (Array.isArray(o)) check(o.includes(v));
  else if (o === "list")
    check(
      Array.isArray(v) &&
        v.length === 5 &&
        v.every((s) => typeof s === "string" && s.length <= 42) &&
        v.some((s) => s.trim()),
    );
  else if (o === "number") check(Number.isFinite(v) && v >= 0 && v <= 1e10);
  else if (o === "reaction")
    check(Number.isInteger(v) && (v === -1 || (v >= 85 && v <= 10000)));
  else {
    check(
      typeof v === "string" &&
        v.trim() &&
        v.length <= (o === "long" ? 220 : 100),
      "Il manque ta réponse ou elle est trop longue.",
    );
    v = v.trim();
    if (e.k === "sheep")
      check(
        ![e.word, e.near].filter(Boolean).map(norm).includes(norm(v)),
        "Un indice, pas le mot lui-même !",
      );
  }
  return v;
}
function modernAct(r, p, x, t) {
  let e = r.event,
    m = e.roles[p.id];
  check(
    m && m.at === x.version && !(p.id in e.answers) && e.end > t,
    "Trop tard ou déjà joué.",
  );
  let v = validate(e, m, x.value);
  e.answers[p.id] = v;
  if (v != null && !e.played.includes(p.id)) e.played.push(p.id);
  if (
    Object.entries(e.roles).every(
      ([i, role]) => !role.options.length || i in e.answers,
    )
  )
    progress(r, t);
}
function remember(r, k) {
  let group = pools.findIndex((pool) => pool.includes(k));
  (r.draws ??= []).push({ k, group });
}
function privateResult(r, e, t) {
  let h = r.history.at(-1),
    article = r.paper[0];
  if (!h || article?.id !== e.id) return;
  if (
    h.winners.length &&
    ["Le corbeau", "Le scandale"].includes(article.level) &&
    !r.practice
  ) {
    (r.reveals ??= []).push({
      at: t + 90000,
      actors: list(r, e.ids),
      task: e.roles[e.ids[0]].text,
      id: e.id,
    });
  }
  for (let i of e.ids)
    if (e.roles[i].sent) {
      let p = r.players[i];
      p.result = {
        id: e.id,
        winners: h.winners,
        title: e.title,
        at: t,
        headline: h.winners.length
          ? list(r, h.winners) + " • victoire"
          : "Coup raté",
        stake: e.stake,
        lines: [article.text],
        losers: list(
          r,
          e.ids.filter((j) => !h.winners.includes(j) && e.answers[j] != null),
        ),
        source: e.source,
      };
    }
}
function secondary(r, t, fn) {
  let main = r.event,
    next = r.next;
  r.event = r.side;
  try {
    const e = r.side;
    let changed = fn();
    if (e && !r.event) privateResult(r, e, t);
    return changed;
  } finally {
    r.side = r.event;
    r.event = main;
    r.next = next;
  }
}
function startSide(r, t, k) {
  if (!active(r).length) return;
  secondary(r, t, () => {
    const prior = r.players.map((p) => p.away);
    try {
      if (active(r).length < catalog[k][2]) return;
      old.start(r, t, k);
      if (r.event) {
        r.event.stake = stake(r);
        remember(r, k);
      }
    } finally {
      r.players.forEach((p, i) => (p.away = prior[i]));
    }
  });
}
export function start(r, t, forced) {
  check(r.phase === "live" && !r.event);
  let comeback = !forced && r.afterJudas != null && active(r).length >= 3;
  let k =
    forced ||
    (comeback ? "trial" : null) ||
    (!r.round && !r.weights && active(r).length >= 3 ? "sans" : choose(r));
  if (!k) {
    r.next = t + 60000;
    return;
  }
  check(Object.hasOwn(catalog, k));
  if (
    !forced &&
    [3, 4].includes(pools.findIndex((a) => a.includes(k))) &&
    k !== "judas"
  ) {
    if (!r.side) startSide(r, t, k);
    r.next = t + [300, 150, 75][r.pace] * 1000;
    return;
  }
  if (names[k]) {
    let oldAway = r.players.map((p) => p.away);
    try {
      if (
        r.side &&
        active(r).filter((p) => !r.side.ids.includes(p.id)).length >= 4
      )
        for (let i of r.side.ids) r.players[i].away = true;
      batch(r, t, k);
    } finally {
      r.players.forEach((p, i) => (p.away = oldAway[i]));
    }
  } else {
    old.start(r, t, k);
    r.event.stake = stake(r);
  }
  remember(r, k);
}
export function act(r, p, x, t) {
  check(r.phase === "live");
  if (r.side && x.event === r.side.id)
    return secondary(r, t, () => old.act(r, p, x, t));
  let e = r.event;
  check(e && e.id === x.event, "Cette manche est finie.");
  if (e.modern) return modernAct(r, p, x, t);
  old.act(r, p, x, t);
  if (!r.event) privateResult(r, e, t);
}
export function tick(r, t) {
  if (r.phase !== "live") return false;
  let changed = r.side ? secondary(r, t, () => old.tick(r, t)) : false;
  if (r.reveals?.length && r.reveals[0].at <= t && !r.event) {
    const z = r.reveals.shift();
    r.paper.unshift({
      at: t,
      id: "bis" + z.id,
      level: "Deuxième couche",
      title: z.actors + " • le fin mot de l’histoire",
      text: "Voilà le coup monté en douce. « " + z.task + " »",
    });
    for (let p of r.players)
      note(r, p, "La mèche est vendue.", "paper", t + 900000, false);
    changed = true;
  }
  if (!r.event) {
    if (t < r.next) return changed;
    if (
      r.side &&
      active(r).filter((p) => !r.side.ids.includes(p.id)).length < 4
    ) {
      r.next = r.side.end;
      return true;
    }
    start(r, t);
    return true;
  }
  const e = r.event;
  if (!e.modern) {
    let updated = old.tick(r, t);
    if (!r.event) privateResult(r, e, t);
    return changed || updated;
  }
  if (t >= e.end) {
    progress(r, t);
    return true;
  }
  return changed;
}
export function resolve(r, t, expired = false, skip = false) {
  const hadMain = !!r.event;
  if (r.event?.modern) finish(r, t, skip);
  else if (r.event) old.resolve(r, t, expired, skip);
  if (skip && !hadMain && r.side)
    secondary(r, t, () => old.resolve(r, t, false, true));
  if (!skip && r.side) secondary(r, t, () => old.resolve(r, t, true));
}
export function view(r, p, t) {
  const e = r.event;
  const s = old.view({ ...r, event: e?.modern ? null : e }, p, t);
  s.active = p.id === 0 ? (e?.id ?? r.side?.id) : undefined;
  s.result = p.result;
  if (e?.modern && e.ids.includes(p.id)) {
    const m = e.roles[p.id];
    s.task = {
      id: e.id,
      title: e.title,
      role: m?.role || "À suivre",
      family: e.ids.length === 2 ? "Duel" : "Tous ensemble",
      people: e.ids,
      stake: e.stake,
      art: e.art,
      end: e.end,
      version: e.version,
      stage: e.stage,
      text: m?.text || "Au tour de " + list(r, Object.keys(e.roles)) + ".",
      options: m?.options || [],
      labels: m?.labels,
      secret: m?.secret,
      count: m?.count,
      hints: m?.hints,
      peer: m?.peer,
      done: !m || p.id in e.answers,
      waiting: !m,
      info:
        e.stage === "vote"
          ? "Dépouillement à la fin du vote"
          : e.stage === "relay"
            ? "Le suivant ne verra que ta version"
            : e.stage === "speed"
              ? "Trois questions. Moins de la moitié trouve ? La suivante vaut double."
              : stems[e.k] || e.k === "myth"
                ? "Ensuite, vote anonyme. Impossible de voter pour toi."
                : "Résultat à la fin de la manche.",
    };
  } else if (s.task)
    Object.assign(s.task, {
      stake: e.stake,
      role: "Ta consigne",
      people: e.ids.length <= 2 && s.task.peer != null ? e.ids : [p.id],
    });
  if (r.side) {
    let m = old.view({ ...r, event: r.side }, p, t).task;
    if (m) {
      m.stake = r.side.stake;
      m.role = "En douce";
      m.people = m.peer != null ? [p.id, m.peer] : [p.id];
      if (!s.task || s.task.done) s.task = m;
      else s.side = m;
    }
  }
  return s;
}
export function bot(r, e, i) {
  let m = e.roles[i],
    o = m.options,
    pick = (arr) => arr[Math.floor(random(r) * arr.length)];
  if (m.count) return mix(r, o).slice(0, m.count);
  if (o === "number") return Math.round(e.a * (0.5 + random(r)));
  if (o === "reaction") return 175 + Math.floor(random(r) * 430);
  if (o === "list") return mix(r, e.key);
  if (o === "text" || o === "long") {
    if (e.k === "myth") return e.decoys[i % e.decoys.length];
    if (e.k === "sms")
      return pick([
        "tu dormais",
        "le groupe était muet",
        "la vidéo s’effaçait",
        "personne ne lisait les mails du dimanche",
        "c’était le mot de passe du Wi-Fi",
        "le curé avait raccroché",
      ]);
    if (e.k === "dialog" || e.k === "last")
      return pick([
        "Tu l’as dit à ma femme ?",
        "Je t’expliquerai dans le taxi.",
        "Laisse-moi au moins finir mon dessert.",
        "Pour ma défense, il faisait noir.",
        "Ça dépend de ton forfait.",
        "Moi aussi je t’aimais bien avant.",
      ]);
    if (["sell", "slogan"].includes(e.k))
      return pick([
        "Un cadeau à faire à son ex.",
        "Déjà remboursé par trois mutuelles sur quatre.",
        "Fabriqué en France, assumé nulle part.",
        "Votre famille a assez souffert. Offrez-lui autre chose.",
        "Satisfait ou déshérité.",
        "La première fois, on vous tient la main.",
        "À ce prix-là, même votre beau-père va craquer.",
      ]);
    if (e.k === "story")
      return [
        "le curé",
        "a vendu sa voiture",
        "dans la baignoire",
        "« Je croyais que c’était compris. »",
      ][e.ids.indexOf(i) % 4];
    if (e.k === "phone")
      return m.text.slice(0, 55) + "… avec " + replies[i].slice(0, 35);
    if (e.k === "tele") return pick(["une huître", "un notaire", "un ex"]);
    if (e.k === "sheep")
      return pick([
        "cher",
        "moite",
        "à deux",
        "dimanche",
        "fidélité",
        "délicat",
        "coupable",
      ]);
    return replies[i % replies.length];
  }
  if (e.k === "bid" && e.bid && e.stage === "auction") return "Chiche !";
  if (e.k === "poll") return r.favorite || o[0];
  if (e.k === "rat" || e.k === "pair" || e.k === "choir" || e.k === "word")
    return o[0];
  if (e.k === "swap" && i === e.ids[1]) return o[0];
  return pick(o);
}
export function bots(r, t, except = -1) {
  for (let n = 0; n < 24; n++) {
    let e = [r.event, r.side].find(
      (e) =>
        e &&
        e.ids.some(
          (i) =>
            i !== except &&
            e.roles[i]?.sent &&
            e.roles[i].options.length &&
            !(i in e.answers),
        ),
    );
    if (!e) return;
    let version = e.version;
    for (let i of e.ids) {
      if ((r.event !== e && r.side !== e) || version !== e.version) break;
      const m = e.roles[i];
      if (i === except || !m?.sent || !m.options.length || i in e.answers)
        continue;
      act(
        r,
        r.players[i],
        { event: e.id, version: m.at, value: bot(r, e, i) },
        t,
      );
    }
  }
}
