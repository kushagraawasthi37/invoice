import path from "path";
import { run } from "vitest";

async function main() {
  const root = path.resolve(".");
  console.log("Running Vitest programmatically from root:", root);
  const result = await run({
    root,
    include: [
      "tests/**/*.test.js",
      "tests/**/*.spec.js",
      "server/**/*.test.js",
    ],
    environment: "node",
    threads: false,
  });
  // `run` may return exit code or object; normalize
  const code = typeof result === "number" ? result : 0;
  process.exit(code);
}

main().catch(err => {
  console.error(err);
  process.exit(2);
});
