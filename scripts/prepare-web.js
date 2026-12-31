const fs = require("node:fs");
const path = require("node:path");
const root = process.cwd();
const out = path.join(root, "www");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const file of ["index.html", "styles.css", "app.js", "library.js", "manifest.webmanifest", "icon.svg", "sw.js"]) {
  const source = path.join(root, file);
  if (!fs.existsSync(source)) throw new Error("Missing required web asset: " + file);
  fs.copyFileSync(source, path.join(out, file));
}
console.log("Prepared " + out + " with 7 web assets.");
