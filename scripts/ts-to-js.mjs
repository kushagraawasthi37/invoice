import fs from "fs";
import path from "path";
import { transformSync } from "esbuild";

const ROOT = path.resolve(".");
const BACKUP_DIR = path.join(ROOT, "backup_ts");
const EXCLUDE_DIRS = [
  "node_modules",
  ".git",
  "dist",
  "build",
  "patches",
  "drizzle/migrations",
  "drizzle/meta",
];

function isExcluded(p) {
  return EXCLUDE_DIRS.some(d => p.includes(path.join(ROOT, d)));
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

ensureDir(BACKUP_DIR);

const allFiles = walk(ROOT).filter(f => /\.(ts|tsx)$/.test(f));

// Build set of module roots for resolution
const moduleRoots = new Set(allFiles.map(f => f.replace(/\.(ts|tsx)$/, "")));

for (const file of allFiles) {
  const rel = path.relative(ROOT, file);
  const ext = path.extname(file);
  const isTSX = ext === ".tsx";
  const targetExt = isTSX ? ".jsx" : ".js";
  const outFile = file.replace(/\.(ts|tsx)$/, targetExt);

  // backup original
  const backupPath = path.join(BACKUP_DIR, rel);
  ensureDir(path.dirname(backupPath));
  fs.copyFileSync(file, backupPath);

  let src = fs.readFileSync(file, "utf8");

  // adjust relative imports to point to .js/.jsx when target exists
  // Replace relative import string literals (e.g. './foo', '../bar/baz')
  src = src.replace(/(['"])(\.{1,2}\/[^'"\n]+)\1/g, (m, quote, imp) => {
    const abs = path.resolve(path.dirname(file), imp);
    if (moduleRoots.has(abs)) {
      const jsExists = fs.existsSync(abs + ".tsx") ? ".jsx" : ".js";
      return `${quote}${imp}${jsExists}${quote}`;
    }
    return m;
  });

  // remove `import type` and `export type` lines
  src = src.replace(/^\s*import\s+type[\s\S]*?;\s*$/gm, "");
  src = src.replace(/^\s*export\s+type[\s\S]*?;\s*$/gm, "");

  // transpile with esbuild to strip types
  const loader = isTSX ? "tsx" : "ts";
  try {
    const result = transformSync(src, {
      loader,
      format: "esm",
      target: ["es2020"],
    });
    ensureDir(path.dirname(outFile));
    fs.writeFileSync(outFile, result.code, "utf8");
    console.log("Converted:", rel, "→", path.relative(ROOT, outFile));
  } catch (err) {
    // Fallback to TypeScript transpileModule when esbuild fails
    try {
      const ts = await import("typescript");
      const transpiled = ts.transpileModule(src, {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          jsx: isTSX ? ts.JsxEmit.Preserve : undefined,
          target: ts.ScriptTarget.ES2020,
          esModuleInterop: true,
        },
      });
      ensureDir(path.dirname(outFile));
      fs.writeFileSync(outFile, transpiled.outputText, "utf8");
      console.log(
        "Converted (ts transpile):",
        rel,
        "→",
        path.relative(ROOT, outFile)
      );
    } catch (tsErr) {
      console.error("Failed to transpile", rel, err, tsErr);
    }
  }
}

// Move .d.ts files to backup
const dtsFiles = walk(ROOT).filter(f => f.endsWith(".d.ts"));
for (const f of dtsFiles) {
  const rel = path.relative(ROOT, f);
  const backupPath = path.join(BACKUP_DIR, rel);
  ensureDir(path.dirname(backupPath));
  fs.copyFileSync(f, backupPath);
  fs.unlinkSync(f);
  console.log("Moved declaration file to backup:", rel);
}

console.log("Conversion complete. Originals are in", BACKUP_DIR);
