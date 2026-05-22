import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";
const PROJECT_ROOT = import.meta.dirname;
const LOG_DIR = path.join(PROJECT_ROOT, ".manus-logs");
const PROJECT_CONFIG_PATH = path.resolve(PROJECT_ROOT, ".project-config.json");
const MAX_LOG_SIZE_BYTES = 1 * 1024 * 1024;
const TRIM_TARGET_BYTES = Math.floor(MAX_LOG_SIZE_BYTES * 0.6);
function loadDevFallbackEnv() {
  if (process.env.NODE_ENV !== "development") {
    return {};
  }
  if (!fs.existsSync(PROJECT_CONFIG_PATH)) {
    return {};
  }
  try {
    const raw = fs.readFileSync(PROJECT_CONFIG_PATH, "utf-8");
    const config = JSON.parse(raw);
    const source = {
      VITE_APP_ID: config?.secrets?.VITE_APP_ID ?? config?.env_vars?.VITE_APP_ID,
      VITE_FIREBASE_API_KEY: config?.secrets?.VITE_FIREBASE_API_KEY ?? config?.env_vars?.VITE_FIREBASE_API_KEY,
      VITE_FIREBASE_AUTH_DOMAIN: config?.secrets?.VITE_FIREBASE_AUTH_DOMAIN ?? config?.env_vars?.VITE_FIREBASE_AUTH_DOMAIN,
      VITE_FIREBASE_PROJECT_ID: config?.secrets?.VITE_FIREBASE_PROJECT_ID ?? config?.env_vars?.VITE_FIREBASE_PROJECT_ID,
      VITE_FIREBASE_STORAGE_BUCKET: config?.secrets?.VITE_FIREBASE_STORAGE_BUCKET ?? config?.env_vars?.VITE_FIREBASE_STORAGE_BUCKET,
      VITE_FIREBASE_MESSAGING_SENDER_ID: config?.secrets?.VITE_FIREBASE_MESSAGING_SENDER_ID ?? config?.env_vars?.VITE_FIREBASE_MESSAGING_SENDER_ID,
      VITE_FIREBASE_APP_ID: config?.secrets?.VITE_FIREBASE_APP_ID ?? config?.env_vars?.VITE_FIREBASE_APP_ID,
      VITE_FRONTEND_FORGE_API_KEY: config?.secrets?.VITE_FRONTEND_FORGE_API_KEY ?? config?.env_vars?.VITE_FRONTEND_FORGE_API_KEY,
      VITE_FRONTEND_FORGE_API_URL: config?.secrets?.VITE_FRONTEND_FORGE_API_URL ?? config?.env_vars?.VITE_FRONTEND_FORGE_API_URL,
      VITE_OAUTH_PORTAL_URL: config?.secrets?.VITE_OAUTH_PORTAL_URL ?? config?.env_vars?.VITE_OAUTH_PORTAL_URL
    };
    return Object.fromEntries(
      Object.entries(source).filter(([, value]) => !!value)
    );
  } catch (error) {
    console.warn(
      "[vite] Failed to load .project-config.json dev fallback:",
      error
    );
    return {};
  }
}
const devFallbackEnv = loadDevFallbackEnv();
for (const [key, value] of Object.entries(devFallbackEnv)) {
  if (!process.env[key]) {
    process.env[key] = value;
  }
}
function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}
function trimLogFile(logPath, maxSize) {
  try {
    if (!fs.existsSync(logPath) || fs.statSync(logPath).size <= maxSize) {
      return;
    }
    const lines = fs.readFileSync(logPath, "utf-8").split("\n");
    const keptLines = [];
    let keptBytes = 0;
    const targetSize = TRIM_TARGET_BYTES;
    for (let i = lines.length - 1; i >= 0; i--) {
      const lineBytes = Buffer.byteLength(`${lines[i]}
`, "utf-8");
      if (keptBytes + lineBytes > targetSize) break;
      keptLines.unshift(lines[i]);
      keptBytes += lineBytes;
    }
    fs.writeFileSync(logPath, keptLines.join("\n"), "utf-8");
  } catch {
  }
}
function writeToLogFile(source, entries) {
  if (entries.length === 0) return;
  ensureLogDir();
  const logPath = path.join(LOG_DIR, `${source}.log`);
  const lines = entries.map((entry) => {
    const ts = (/* @__PURE__ */ new Date()).toISOString();
    return `[${ts}] ${JSON.stringify(entry)}`;
  });
  fs.appendFileSync(logPath, `${lines.join("\n")}
`, "utf-8");
  trimLogFile(logPath, MAX_LOG_SIZE_BYTES);
}
function vitePluginManusDebugCollector() {
  return {
    name: "manus-debug-collector",
    transformIndexHtml(html) {
      if (process.env.NODE_ENV === "production") {
        return html;
      }
      return {
        html,
        tags: [
          {
            tag: "script",
            attrs: {
              src: "/__manus__/debug-collector.js",
              defer: true
            },
            injectTo: "head"
          }
        ]
      };
    },
    configureServer(server) {
      server.middlewares.use("/__manus__/logs", (req, res, next) => {
        if (req.method !== "POST") {
          return next();
        }
        const handlePayload = (payload) => {
          if (payload.consoleLogs?.length > 0) {
            writeToLogFile("browserConsole", payload.consoleLogs);
          }
          if (payload.networkRequests?.length > 0) {
            writeToLogFile("networkRequests", payload.networkRequests);
          }
          if (payload.sessionEvents?.length > 0) {
            writeToLogFile("sessionReplay", payload.sessionEvents);
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
        };
        const reqBody = req.body;
        if (reqBody && typeof reqBody === "object") {
          try {
            handlePayload(reqBody);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
          return;
        }
        let body = "";
        req.on("data", (chunk) => {
          body += chunk.toString();
        });
        req.on("end", () => {
          try {
            const payload = JSON.parse(body);
            handlePayload(payload);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
        });
      });
    }
  };
}
const plugins = [
  react(),
  tailwindcss(),
  jsxLocPlugin(),
  vitePluginManusRuntime(),
  vitePluginManusDebugCollector()
];
var stdin_default = defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1"
    ],
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});
export {
  stdin_default as default
};
