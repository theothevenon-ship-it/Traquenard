let demo
const practice=new URLSearchParams(location.search).has("solo")
function simulate(op,args) {
 const result=demo.dispatch(op,args)
 try{sessionStorage.traqDemo=demo.save()}catch{}
 if(op==="read")queueMicrotask(()=>{if(demo)apply(demo.dispatch("state"))})
 else apply(result)
 return result
}
const lastRead = {};
const $ = (q) => document.querySelector(q),
  root = $("#root");
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
let joinCode = new URLSearchParams(location.search).get("join");
let state,
  feed,
  mode = joinCode ? "join" : "",
  seat = 0,
  draft = "",
  settings = false,
  timer,
  qr = "",
  delta = 0,
  latest = 0;
let tab, peer;
const faces = [
  "Le Faux Frère",
  "La Balance",
  "Le Ripou",
  "Le Mythomane",
  "La Furie",
  "Le Rat",
  "La Girouette",
  "Le Notaire",
  "Le Bonimenteur",
  "La Rebelle",
  "Le Filou",
  "L’Ordure d’honneur",
];
const logo =
  '<div class="logo" aria-label="Traquenard">' +
  [..."TRAQUENARD"]
    .map(
      (l, i) =>
        '<span style="transform:rotate(' +
        [-6, 1, -2, 4, -3, 2, -2, 1, -3, 5][i] +
        "deg) translateY(" +
        [1, 0, -1, 2, -1, 1, -1, 0, 1, -1][i] +
        'px)">' +
        l +
        "</span>",
    )
    .join("") +
  "</div>";
const cover =
  '<img class="cover" src="/cover.webp" alt="Deux complices complotent derrière un convive hilare">';
const face = (i, cls = "") =>
  '<i class="face ' +
  cls +
  '" style="background-position:' +
  ((i % 4) * 100) / 3 +
  "% " +
  Math.floor(i / 4) * 50 +
  '%"></i>';
const btn = (action, label, cls = "") =>
  '<button type="button" class="' +
  cls +
  '" data-do="' +
  action +
  '">' +
  label +
  "</button>";
const time = (t) =>
  new Date(t).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
function toast(s) {
  $("#toast").textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 4200);
}
const get = (path) => fetch("/" + path).then((r) => r.json());
async function api(op, args = {}) {
  if(demo)return simulate(op,args);
  let r = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, code: state?.code, ...args }),
  });
  let data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
async function connect() {
 if(practice){
 const {rehearsal}=await import("/solo.js")
 try{demo=rehearsal(JSON.parse(sessionStorage.traqDemo||"null"))}catch{demo=rehearsal()}
 simulate("state");route();return
 }
  let data = await get("state");
  if (
    data &&
    joinCode &&
    joinCode !== data.code &&
    data.phase !== "end" &&
    !confirm("Quitter ton siège actuel ? Tu ne pourras plus le récupérer ici.")
  ) {
    location.replace("/");
    return;
  }
  if (joinCode && data?.code !== joinCode && !state) {
    render();
    return;
  }
  if (joinCode) history.replaceState(null, "", "/" + location.hash);
  apply(data);
  if (!data) return;
  route();
  feed?.close();
  feed = new EventSource("/events");
  feed.onerror = () =>
    ($("#network").textContent = "Ligne coupée • reconnexion…");
  feed.onopen = () => {
    $("#network").textContent = "";
    for (let k in lastRead) delete lastRead[k];
  };
  feed.onmessage = (e) => {
    let v = JSON.parse(e.data);
    if (!v) {
      feed.close();
      location.replace("/");
      return;
    }
    apply(v);
  };
}
function apply(s) {
  if (
    s &&
    latest &&
    s.notes[0]?.n > latest &&
    s.notes[0].push &&
    !s.silent &&
    s.phase !== "pause"
  )
    toast(s.notes[0].body);
  if (s) {
    latest = Math.max(latest, s.notes[0]?.n || 1);
    delta = s.now - Date.now();
  }
  state = s;
  render();
}
function landing() {
  if (!mode)
    return (
      '<section class="front"><div class="strip">N° 01 <b>ÉDITION DU RÉVEILLON</b> 18 +</div>' +
      logo +
      "<em>Une belle soirée entre ordures.</em>" +
      cover +
      '<div class="actions">' +
      btn("join", "Rejoindre une partie", "red") +
      btn("create", "Créer une partie", "yellow") + btn("solo","Tester en solo","bare try") +
      "</div><small>3 À 12 JOUEURS &nbsp; ✦ &nbsp; CHACUN SON TÉLÉPHONE</small></section>"
    );
  return (
    btn("home", "‹ Retour", "bare") +
    "<h1>" +
    (mode === "join" ? "Incruste-toi" : "Ouvre le bal") +
    "</h1>" +
    (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone
      ? '<p class="ios">Pour recevoir les alertes, note le code si tu en as un. Dans Safari, touche Partager puis Sur l’écran d’accueil. Ouvre l’icône avant de prendre ta place.</p>'
      : "") +
    '<form id="entry">' +
    (mode === "join"
      ? '<label>Code du salon<input required maxlength="8" name="code" autocapitalize="characters" value="' +
        esc(joinCode || "") +
        '" placeholder="8 caractères"></label>'
      : '<div class="row"><label>Places<select name="cap">' +
        Array.from(
          { length: 10 },
          (_, i) => "<option>" + (12 - i) + "</option>",
        ).join("") +
        '</select></label><label>Rythme<select name="pace"><option value="0">Apéro</option><option value="1" selected>Festif</option><option value="2">Foutoir</option></select></label></div>') +
    '<label>Ton petit nom<input required maxlength="18" name="name" autocomplete="nickname" placeholder="Surnom accepté"></label><label>Ta trogne • <span id="alias">' +
    faces[seat] +
    '</span></label><div class="grid">' +
    faces
      .map((n, i) =>
        btn(
          "seat/" + i,
          face(i) + '<span class="sr">' + n + "</span>",
          seat === i ? "picked" : "",
        ),
      )
      .join("") +
    '</div><button class="red">' +
    (mode === "join" ? "À table !" : "Créer le salon") +
    "</button></form>"
  );
}
function soloTools(){
return '<div class="strip training"><span>Solo · 11 invités fictifs</span>'+btn("leave","Quitter","bare")+'</div>'
}
function picker(){
return '<label class="picker">Essayer une autre affaire<select id="choose"><option value="">Choisir parmi 16 jeux…</option>'+state.kinds.map(([key,title])=>'<option value="'+key+'">'+esc(title)+'</option>').join("")+'</select></label>'
}
function controls() {
if(demo)return '<h1>Répétition</h1><p>Tu joues avec onze invités fictifs. Ils votent et répondent automatiquement. Pour les missions physiques, imagine le résultat et déclare-le.</p>'+picker()+(state.phase==="live"?btn("end","Voir le bilan final","yellow"):"")+btn("restart","Recommencer","line")+btn("leave","Retour au jeu","bare")
  let s = state;
  return (
    '<section class="box"><h2>Le standard</h2>' +
    btn(
      "push",
      s.subscribed ? "Retester les alertes" : "Activer les alertes",
      "yellow",
    ) +
    "<p>Sur iPhone, ouvre dans Safari, touche Partager puis Sur l’écran d’accueil. Lance l’icône avant de rejoindre, puis active les alertes. Sinon, reviens ici lire tes avis.</p>" +
    btn(
      "silent",
      s.silent ? "Rétablir les alertes" : "Couper les alertes",
      "line",
    ) +
    btn(
      "away",
      s.away ? "Revenir en jeu" : "Souffler dès la prochaine affaire",
      "line",
    ) +
    (s.me === 0
      ? "<h2>Le patron</h2>" +
        (["live", "pause"].includes(s.phase)
          ? btn(
              s.phase === "pause" ? "resume" : "pause",
              s.phase === "pause" ? "Reprendre" : "Suspendre",
            ) +
            (s.active && s.phase === "live"
              ? btn("skip", "Passer cette affaire", "line")
              : "") +
            btn("end", "Terminer la soirée", "line")
          : "") +
        btn("delete", "Effacer la partie", "bare")
      : "") +
    "</section>"
  );
}
function lobby() {
  let s = state;
  if (!qr) {
    qr = "pending";
    get("qr").then((v) => {
      qr = v;
      render();
    });
  }
  return (
    '<h1>À table !</h1><div class="invite">' +
    (qr !== "pending" ? '<img alt="Invitation" src="' + qr + '">' : "") +
    "<div><small>CODE DU SALON</small><h2>" +
    s.code +
    "</h2>" +
    btn("copy", "Copier le lien", "bare") +
    "</div></div><h3>Les suspects • " +
    s.players.length +
    " / " +
    s.cap +
    '</h3><div class="crowd">' +
    s.players
      .map((p) => "<div>" + face(p.avatar) + esc(p.name) + "</div>")
      .join("") +
    "</div><ol><li>Garde ta consigne secrète.</li><li>Bluffe, respecte les autres. Passe si tu veux.</li><li>Tout toast est facultatif. L’eau compte aussi.</li></ol>" +
    (!s.subscribed ? btn("push", "Activer les alertes", "yellow") : "") +
    (s.me === 0
      ? btn("start", "Lancer la soirée", "red")
      : "<p>Le patron attend ses invités.</p>")
  );
}
let ranking = [],
  rankId;
function rank(m) {
  if (rankId !== m.id) {
    ranking = [];
    rankId = m.id;
  }
  return (
    m.options
      .map((o, i) =>
        btn(
          "rank/" + i,
          (ranking.includes(o) ? ranking.indexOf(o) + 1 + ". " : "") + esc(o),
          ranking.includes(o) ? "yellow" : "line",
        ),
      )
      .join("") +
    (ranking.length === 5 ? btn("top", "Valider mon top 5", "red") : "")
  );
}
function play() {
  let s = state,
    m = s.task;
  if (s.phase === "lobby") return lobby();
  if (s.phase === "end")
    return (
      "<h1>Rideau !</h1>" +
      cover +
      "<p>Vous pouvez reprendre une vie sociale normale. Enfin, essayez.</p>" +
      btn("record", "Récupérer mon casier", "red")
    );
  if (s.phase === "pause")
    return "<h1>Entracte.</h1><p>Les délais sont suspendus.</p>";
  if(demo&&!m){
   let article=s.paper[0]
   return '<article class="box"><small>DERNIÈRE ÉDITION</small><h2>'+esc(article?.title||"Affaire classée")+'</h2><p>'+esc(article?.text||"Rideau.")+'</p>'+btn("next","Affaire suivante","red")+'</article>'+picker()+btn("end","Voir le bilan final","line")
  }
  if (!m)
    return (
      '<section class="idle">' +
      cover +
      "<h1>" +
      (s.away ? "En permission" : "Profite de ta soirée.") +
      "</h1><em>" +
      (s.away ? "Reviens par le standard." : "Des saloperies se préparent.") +
      "</em></section>"
    );
  return (
    '<article class="mission"><div class="strip">' +
    esc(m.family) +
    '<span id="clock"></span></div><h1>' +
    esc(m.title) +
    "</h1><p>" +
    esc(m.text) +
    "</p>" +
    (m.done
      ? "<h3>Déposition enregistrée.</h3>"
      : (m.rank
          ? rank(m)
          : m.options === "number"
            ? '<form id="number"><input required type="number" inputmode="numeric" min="0" max="10000000" name="value"><button>Déposer mon chiffre</button></form>'
            : m.options
                .map((o, i) =>
                  btn(
                    "answer/" + i,
                    esc(o),
                    i === 0 && m.options.length === 2 ? "yellow" : "line",
                  ),
                )
                .join("")) + btn("pass", "Passer sans pénalité", "bare")) +
    (m.peer != null
      ? btn("dm/" + m.peer, "Écrire à " + esc(s.players[m.peer].name), "red")
      : "") +
    "</article>"
  );
}
const badge = (n) => (n ? '<b class="badge">' + n + "</b>" : "");
function dm() {
  let s = state,
    p = s.players[peer];
  if (!p || peer === s.me)
    return (
      "<h1>Les combines</h1>" +
      s.players
        .filter((q) => q.id !== s.me)
        .map((q) =>
          btn(
            "dm/" + q.id,
            face(q.avatar) +
              esc(q.name) +
              badge(s.notes.filter((n) => n.link === "dm/" + q.id).length) +
              "<span>›</span>",
            "person",
          ),
        )
        .join("")
    );
  let block = s.blocked.includes(peer);
  return (
    btn("dm", "‹ Les combines", "bare") +
    "<h2>" +
    esc(p.name) +
    '</h2><div class="row">' +
    btn("muted", s.muted.includes(peer) ? "Réactiver" : "Sourdine", "bare") +
    btn("blocked", block ? "Débloquer" : "Bloquer", "bare") +
    '</div><div class="chat">' +
    s.messages
      .filter((m) => m.from === peer || m.to === peer)
      .map(
        (m) =>
          '<p class="' +
          (m.from === peer ? "" : "mine") +
          '">' +
          esc(m.text) +
          " <small>" +
          time(m.at) +
          "</small></p>",
      )
      .join("") +
    "</div>" +
    (block
      ? "<p>Correspondance suspendue.</p>"
      : '<form id="chat" class="row"><input autocomplete="off" name="text" placeholder="Un mot en douce…" maxlength="400" required value="' +
        esc(draft) +
        '"><button>Envoyer</button></form>')
  );
}
function paper() {
  let s = state,
    items = s.paper;
  return (
    '<section class="paper"><div class="strip">ÉDITION ' +
    (s.phase === "end" ? "FINALE" : "SPÉCIALE") +
    "<span>" +
    items.length +
    " BRÈVES</span></div><h1>La Gazette<br>des Ordures</h1><em>Toute l’actualité dont vous devriez avoir honte.</em>" +
    (s.phase === "end"
      ? cover +
        "<h3>Les gros titres</h3>" +
        items
          .filter(
            (i) =>
              ["La récidive", "Le flagrant délit", "Le scandale"].includes(
                i.level,
              ) || i.title.includes("retourne"),
          )
          .concat(items)
          .filter((v, i, a) => a.indexOf(v) === i)
          .slice(0, 3)
          .map((i) => '<a href="#paper/' + i.id + '">' + esc(i.title) + "</a>")
          .join("")
      : "") +
    (items
      .map(
        (i) =>
          '<article id="news' +
          i.id +
          '"><small>' +
          time(i.at) +
          " • " +
          i.level +
          "</small><h2>" +
          esc(i.title) +
          "</h2>" +
          esc(i.text) +
          (i.source
            ? ' <a target="_blank" rel="noopener" href="' +
              i.source +
              '">Source</a>'
            : "") +
          "</article>",
      )
      .join("") || "<p>Rien à déclarer. C’est louche.</p>") +
    "</section>"
  );
}
function record() {
  let s = state,
    p = s.players[s.me];
  return (
    '<h1>Mon casier</h1><article class="box center">' +
    face(p.avatar, "large") +
    "<h2>" +
    esc(p.name) +
    "</h2><em>" +
    s.title +
    "</em>" +
    Object.entries(s.stats)
      .map(([k, v]) => '<div class="strip">' + k + "<b>" + v + "</b></div>")
      .join("") +
    "<p>Présente toutes les qualités requises pour exercer le pouvoir.</p>" +
    btn("save", "Exporter en image", "yellow") +
    "</article>" +
    s.log
      .map(
        (l) =>
          "<p>" + time(l.at) + " • " + esc(l.title) + " — " + l.result + "</p>",
      )
      .join("") +
    (s.phase === "end" ? btn("again", demo?"Rejouer en solo":"Nouvelle partie") : "")
  );
}
async function save() {
  let s = state,
    p = s.players[s.me],
    c = document.createElement("canvas"),
    g = c.getContext("2d"),
    img = new Image();
  img.src = "/faces.webp";
  await img.decode();
  await document.fonts.ready;
  c.width = 850;
  c.height = 1000 + Object.keys(s.stats).length * 62;
  g.fillStyle = "#feebc5";
  g.fillRect(0, 0, c.width, c.height);
  g.lineWidth = 12;
  g.strokeRect(24, 24, 802, c.height - 48);
  g.textAlign = "center";
  function line(v, y, n, color = "#231e19") {
    g.fillStyle = color;
    g.font = n + "px Anton, sans-serif";
    g.fillText(v, 425, y, 740);
  }
  line("TRAQUENARD", 145, 105, "#cf2733");
  line("CASIER JUDICIAIRE", 212, 42);
  g.drawImage(
    img,
    (p.avatar % 4) * 240,
    Math.floor(p.avatar / 4) * 320,
    240,
    320,
    290,
    245,
    270,
    360,
  );
  line(p.name, 692, 70);
  line(s.title, 786, 64, "#cf2733");
  Object.entries(s.stats).forEach(([k, v], i) =>
    line(k + " • " + v, 870 + i * 62, 42),
  );
  line(
    "Présente toutes les qualités requises pour exercer le pouvoir.",
    c.height - 75,
    32,
  );
  let a = document.createElement("a");
  a.href = c.toDataURL();
  a.download = "Casier-Traquenard.png";
  a.click();
}
const sections = {
  play: ["Jouer", play, "M5 4l16 8-16 8z"],
  dm: ["Combines", dm, "M3 4h18v13H9l-5 4v-4H3z M4 5l8 7 8-7"],
  paper: [
    "Gazette",
    paper,
    "M3 3h18v18H3z M6 7h12M6 11h5v6H6z M14 11h4m-4 5h4",
  ],
  record: [
    "Casier",
    record,
    "M2 5h20v14H2z M5 15q3-5 6 0 M8 8a2 2 0 1 1-.1 0 M14 9h5m-5 5h5",
  ],
};
function render() {
  let s = state;
  if (!s) {
    root.innerHTML = landing();
    return;
  }
  let [key, arg] = location.hash.slice(1).split("/");
  tab = Object.hasOwn(sections, key) ? key : "play";
  peer = arg === undefined ? null : Number(arg);
  let html =
    "<header>" +
    logo +
    btn("settings", settings ? "Fermer" : demo?"Mode solo":"Réglages", "bare") +
    "</header>" + (demo?soloTools():"") +
    (settings ? controls() : sections[tab][1]()) +
    (demo&&!settings&&tab==="play"&&s.task?btn("advance","Avancer d’une minute","line")+btn("next","Affaire suivante","yellow")+picker():"") +
    "<nav>" +
    Object.entries(sections)
      .map(([k, [label, _, d]]) =>
        btn(
          k,
          '<svg viewBox="0 0 24 24"><path d="' +
            d +
            '"/></svg>' +
            label +
            badge(s.notes.filter((n) => n.link.split("/")[0] === k).length),
          tab === k ? "on" : "",
        ),
      )
      .join("") +
    "</nav>";
  let inp = $("form input:focus"),
    pos = inp?.selectionStart,
    value = inp?.value;
  if (root.dataset.last !== html) {
    root.dataset.last = html;
    root.innerHTML = html;
    if (inp && $("form input")?.name === inp.name) {
      let i = $("form input");
      i.value = value;
      i.focus({ preventScroll: true });
      if (pos != null) i.setSelectionRange(pos, pos);
    }
    if ($(".chat")) $(".chat").scrollTop = 1e6;
  }
  clock();
  if (!settings && !document.hidden) {
    const link = tab === "dm" ? "dm/" + peer : tab;
    let n = s.notes.find(
      (n) => n.link === link || (tab !== "dm" && n.link.startsWith(link + "/")),
    );
    if (n && n.n !== lastRead[link]) {
      lastRead[link] = n.n;
      api("read", { link, n: n.n }).catch(() => delete lastRead[link]);
    }
  }
}
function clock() {
  let el = $("#clock");
  if (!el) return;
  if(demo){el.textContent=Math.ceil((state.task.end-state.now)/60000)+" min simulées";return}
  let sec = Math.max(
    0,
    Math.ceil((state.task.end - Date.now() - delta) / 1000),
  );
  el.textContent =
    Math.floor(sec / 60) + " min " + String(sec % 60).padStart(2, "0");
}
setInterval(clock, 1000);
function route() {
  settings = false;
  draft = "";
  render();
  scrollTo(0, 0);
  if (tab === "paper" && peer) $("#news" + peer)?.scrollIntoView();
}
onhashchange = route;
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && state) render();
});
const sw = navigator.serviceWorker;
if (sw) {
  sw.register("/sw.js").catch(() => {});
  sw.onmessage = (e) => {
    location.hash = e.data;
    route();
  };
}
async function alerts() {
  if (!sw || !window.PushManager || !window.Notification)
    throw Error(
      "Sur iPhone, ajoute le site à l’écran d’accueil et ouvre son icône. Les avis restent disponibles ici.",
    );
  if ((await Notification.requestPermission()) !== "granted")
    throw Error("Alertes désactivées. Retrouve les avis dans les onglets.");
  let reg = await sw.ready;
  let sub =
    (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: state.key,
    }));
  await api("subscribe", { sub });
  toast("Abonnement enregistré. Vérifie la réception du test.");
}
root.onchange=e=>{if(demo&&e.target.id==="choose"&&e.target.value){settings=false;location.hash="play";simulate("next",{kind:e.target.value});scrollTo(0,0)}}
root.onclick = async (e) => {
  let b = e.target.closest("[data-do]");
  if (!b) return;
  let [op, arg] = b.dataset.do.split("/"),
    s = state;
  try {
    if(op==="solo"){location.assign("/?solo=1");return}
    if(demo&&["leave","again","restart"].includes(op)){
     try{sessionStorage.removeItem("traqDemo")}catch{}
     location.replace(op==="leave"?"/":"/?solo=1");return
    }
    if(demo&&["next","advance"].includes(op)){simulate(op);scrollTo(0,0);return}
    if (["join", "create", "home"].includes(op)) {
      mode = op === "home" ? "" : op;
      render();
      return;
    }
    if (op === "seat") {
      seat = +arg;
      $(".picked").classList.remove("picked");
      b.classList.add("picked");
      $("#alias").textContent = faces[seat];
      return;
    }
    if (op === "again") {
      feed.close();
      mode = "";
      location.hash = "";
      root.dataset.last = "";
      state = null;
      render();
      return;
    }
    if (Object.hasOwn(sections, op)) {
      location.hash = b.dataset.do;
      route();
      return;
    }
    if (op === "settings") {
      settings = !settings;
      render();
      return;
    }
    if (op === "copy") {
      if (!navigator.clipboard) {
        prompt("Lien à copier", location.origin + "/?join=" + s.code);
        return;
      }
      await navigator.clipboard.writeText(location.origin + "/?join=" + s.code);
      toast("Invitation copiée.");
      return;
    }
    if (op === "save") return await save();
    if (op === "push") return await alerts();
    if (
      ["end", "delete", "skip"].includes(op) &&
      !confirm(
        {
          end: "Clôturer définitivement la soirée ?",
          delete: "Effacer tout le salon, messages inclus ?",
          skip: "Classer sans suite ?",
        }[op],
      )
    )
      return;
    if (op === "rank") {
      let v = s.task.options[+arg];
      if (ranking.includes(v)) ranking = ranking.filter((x) => x !== v);
      else if (ranking.length < 5) ranking.push(v);
      render();
      return;
    }
    if (op === "top") return await answer(ranking);
    if (op === "answer" || op === "pass")
      return await answer(op === "pass" ? null : s.task.options[+arg]);
    let result = await api(op, {
      event: s.active,
      to: peer,
      value: Array.isArray(s[op]) ? !s[op].includes(peer) : !s[op],
    });
    if (!result) location.replace("/");
    if (["end", "resume", "pause", "skip"].includes(op)) {
      settings = false;
      location.hash = "play";
      render();
    }
  } catch (err) {
    toast(err.message);
  }
};
function answer(value) {
  if(demo)scrollTo(0,0);
  return api("answer", {
    event: state.task.id,
    version: state.task.version,
    value,
  });
}
root.oninput = (e) => {
  if (e.target.name === "text") draft = e.target.value;
};
root.onsubmit = async (e) => {
  e.preventDefault();
  let form = e.target,
    fields = Object.fromEntries(new FormData(form)),
    b = form.querySelector("button:not([type=button])");
  if (b.disabled) return;
  b.disabled = true;
  try {
    if (form.id === "entry") {
      await api(mode, {
        ...fields,
        avatar: seat,
        code: fields.code?.trim().toUpperCase(),
        cap: +fields.cap,
        pace: +fields.pace,
      });
      joinCode = null;
      qr = "";
      latest = 0;
      for (let k in lastRead) delete lastRead[k];
      history.replaceState(null, "", "/#play");
      await connect();
      scrollTo(0, 0);
      return;
    }
    if (form.id === "chat") {
      await api("chat", {
        to: peer,
        text: fields.text,
        nonce: crypto.randomUUID?.() || String(Math.random()),
      });
      draft = "";
      if ($("#chat input")) $("#chat input").value = "";
    }
    if (form.id === "number") await answer(+fields.value);
  } catch (err) {
    toast(err.message);
  } finally {
    b.disabled = false;
  }
};
connect().catch(() => {
  $("#network").textContent = "Connexion impossible. Recharge la page.";
});
