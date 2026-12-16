const el = (id) => document.getElementById(id);
for (let i = 0; i < 12; i++)
  el("player").add(new Option("Zigoto " + (i + 1), i));
let code;
document.onclick = async (e) => {
  if (e.target.tagName !== "BUTTON") return;
  let data = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      op: "lab",
      cmd: e.target.id,
      weights: [...document.querySelectorAll("#mix input")].map((f) =>
        Number(f.value),
      ),
      secret: location.hash.slice(1),
      code,
      player: +el("player").value,
      kind: el("kind").value,
      minutes: +el("minutes").value,
      auto: el("auto").checked,
    }),
  }).then((r) => r.json());
  if (data.code) code = data.code;
  if (data.distribution) {
    let n = data.distribution.reduce((a, b) => a + b.count, 0);
    if (!el("mix").children.length || e.target.id === "new")
      el("mix").innerHTML = data.distribution
        .map(
          (d) =>
            "<label>" +
            d.group +
            ' <input type="number" min="0" max="100" value="' +
            d.weight +
            '"></label>',
        )
        .join(" ");
    el("actual").textContent =
      n +
      " événements • " +
      data.distribution
        .map(
          (d) =>
            d.group +
            " " +
            d.count +
            " (" +
            Math.round((100 * d.count) / (n || 1)) +
            " %)",
        )
        .join(" · ");
  }
  if (!el("kind").length)
    for (let [k, v] of Object.entries(data.kinds || {}))
      el("kind").add(new Option(v[0], k));
  document.querySelector("pre").textContent = JSON.stringify(data, null, 2);
};
