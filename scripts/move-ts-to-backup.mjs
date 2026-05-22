import fs from "fs";
import path from "path";

const ROOT = path.resolve(".");
const BACKUP = path.join(ROOT, "backup_ts");
const EXCLUDE = ["node_modules", ".git", "dist", "build", "backup_ts"];

function isExcluded(p) {
  return EXCLUDE.some(d => p.includes(path.join(ROOT, d)));
}

function walk(dir) {
  const files = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (isExcluded(full)) continue;
    if (stat.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

ensureDir(BACKUP);

const files = walk(ROOT).filter(f => /\.(ts|tsx)$/.test(f));
for (const f of files) {
  const rel = path.relative(ROOT, f);
  const dest = path.join(BACKUP, rel);
  ensureDir(path.dirname(dest));
  fs.renameSync(f, dest);
  console.log("Moved", rel, "→", path.relative(ROOT, dest));
}

console.log("Move complete. Originals are in", BACKUP);
