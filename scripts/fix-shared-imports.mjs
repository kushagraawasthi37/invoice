import fs from "fs";
import path from "path";

const ROOT = path.resolve(".");
const SERVER_DIR = path.join(ROOT, "server");

function walk(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out.push(...walk(full));
    else if (/\.js$/.test(full)) out.push(full);
  }
  return out;
}

function ensureJsExt(p) {
  if (/\.[a-zA-Z0-9]+$/.test(p)) return p;
  return p + ".js";
}

const files = walk(SERVER_DIR);
let changed = 0;
for (const file of files) {
  let src = fs.readFileSync(file, "utf8");
  const dirname = path.dirname(file);
  const re = /from\s*(["'])@shared\/([^"']+)\1/g;
  let m;
  let out = src;
  const replacements = [];
  while ((m = re.exec(src)) !== null) {
    const quote = m[1];
    const spec = m[2];
    const target = path.join(ROOT, "shared", spec);
    let rel = path.relative(dirname, target).split(path.sep).join("/");
    if (!rel.startsWith(".")) rel = "./" + rel;
    rel = ensureJsExt(rel);
    replacements.push({ from: m[0], to: `from ${quote}${rel}${quote}` });
  }
  for (const r of replacements) {
    if (out.includes(r.from)) {
      out = out.replace(r.from, r.to);
    }
  }
  if (out !== src) {
    fs.writeFileSync(file, out, "utf8");
    console.log("Patched", path.relative(ROOT, file));
    changed++;
  }
}

console.log("Done. Files changed:", changed);
