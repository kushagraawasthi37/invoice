import fs from "fs";
import path from "path";

const ROOT = path.resolve(".");
const TARGET_BASE = path.join(ROOT, "tests");

function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

function walk(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const all = walk(ROOT).filter(f => f.endsWith(".test.js"));
for (const file of all) {
  const rel = path.relative(ROOT, file);
  const parent = path.dirname(rel); // e.g., server
  const targetDir = path.join(TARGET_BASE, parent);
  ensureDir(targetDir);
  let src = fs.readFileSync(file, "utf8");

  // rewrite import/export specifiers that are relative
  src = src.replace(/(['"])(\.\.{0,2}\/[^'"\n]+)\1/g, (m, q, spec) => {
    // resolve spec from old file location
    const possible = [spec, spec + ".js", spec + ".mjs", spec + ".cjs"];
    let resolved = null;
    for (const p of possible) {
      const abs = path.resolve(path.dirname(file), p);
      if (fs.existsSync(abs)) {
        resolved = abs;
        break;
      }
    }
    if (!resolved) {
      // leave as-is
      return m;
    }
    // compute new relative path from targetDir to resolved
    let newRel = path.relative(targetDir, resolved).replace(/\\/g, "/");
    if (!newRel.startsWith(".")) newRel = "./" + newRel;
    // remove .js extension only if spec originally had no extension? Keep extension to be safe
    return q + newRel + q;
  });

  const targetPath = path.join(targetDir, path.basename(file));
  fs.writeFileSync(targetPath, src, "utf8");
  fs.unlinkSync(file);
  console.log("Moved test:", rel, "→", path.relative(ROOT, targetPath));
}

console.log("All tests moved to tests/");
