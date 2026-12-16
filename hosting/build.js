import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const assets = {};
function add(path, type, file, content = readFileSync(file)) {
  assets[path] = [type, Buffer.from(content).toString("base64")];
}
const bundle = async (entry, options = {}) =>
  (
    await build({
      entryPoints: [entry],
      write: false,
      bundle: true,
      format: "esm",
      platform: "browser",
      ...options,
    })
  ).outputFiles[0].text;
const qr = await bundle("node_modules/qrcode/lib/browser.js", {
  format: "iife",
  globalName: "TraquenardWeb",
  minify: true,
});
add(
  "/app.js",
  "text/javascript",
  null,
  qr + "\n" + readFileSync("public/app.js", "utf8"),
);
add("/solo.js", "text/javascript", null, await bundle("solo.js"));
add("/", "text/html", "public/index.html");
for (let [f, type] of Object.entries({
  "style.css": "text/css",
  "manifest.webmanifest": "application/manifest+json",
  "cover.webp": "image/webp",
  "faces.webp": "image/webp",
  "192.png": "image/png",
  "512.png": "image/png",
}))
  add("/" + f, type, "public/" + f);
for (let [key, f, w] of [
  ["anton", "anton", 400],
  ["barlow", "barlow-condensed", 700],
])
  add(
    "/" + key + ".woff2",
    "font/woff2",
    "node_modules/@fontsource/" +
      f +
      "/files/" +
      f +
      "-latin-" +
      w +
      "-normal.woff2",
  );
const worker = await bundle("hosting/worker.js");
writeFileSync(
  resolve(process.argv[2] || "/tmp/traquenard-worker.mjs"),
  "const assets=" + JSON.stringify(assets) + ";\n" + worker,
);
