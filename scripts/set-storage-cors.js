/**
 * Sets Firebase Storage CORS configuration.
 * Uses only Node.js built-in modules — no npm install required.
 *
 * Usage:
 *   node scripts/set-storage-cors.js <path-to-service-account-key.json>
 *
 * Get the service account key from:
 *   Firebase Console → Project Settings → Service Accounts → Generate new private key
 */

import https from "https";
import crypto from "crypto";
import fs from "fs";

const BUCKET = "inovice-sass.firebasestorage.app";

const CORS_CONFIG = [
  {
    origin: ["*"],
    method: ["GET", "HEAD", "POST", "PUT", "DELETE"],
    maxAgeSeconds: 3600,
    responseHeader: [
      "Content-Type",
      "Content-Length",
      "Content-Disposition",
      "Authorization",
      "x-goog-resumable",
    ],
  },
];

function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, res => {
      let data = "";
      res.on("data", chunk => (data += chunk));
      res.on("end", () => resolve({ status: res.statusCode, body: data }));
    });
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

async function getAccessToken(key) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iss: key.client_email,
      sub: key.client_email,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
      scope: "https://www.googleapis.com/auth/devstorage.full_control",
    })
  ).toString("base64url");

  const toSign = `${header}.${payload}`;
  const sign = crypto.createSign("RSA-SHA256");
  sign.update(toSign);
  const sig = sign.sign(key.private_key, "base64url");
  const jwt = `${toSign}.${sig}`;

  const body = `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}`;
  const res = await request(
    {
      hostname: "oauth2.googleapis.com",
      path: "/token",
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Content-Length": Buffer.byteLength(body),
      },
    },
    body
  );

  const parsed = JSON.parse(res.body);
  if (!parsed.access_token) throw new Error("Token exchange failed: " + res.body);
  return parsed.access_token;
}

async function applyCors(token) {
  const body = JSON.stringify({ cors: CORS_CONFIG });
  const res = await request(
    {
      hostname: "storage.googleapis.com",
      path: `/storage/v1/b/${encodeURIComponent(BUCKET)}?fields=cors`,
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      },
    },
    body
  );

  if (res.status !== 200) throw new Error(`GCS API error (HTTP ${res.status}): ${res.body}`);
  return JSON.parse(res.body);
}

const keyPath = process.argv[2];
if (!keyPath) {
  console.error("Usage: node scripts/set-storage-cors.js <service-account-key.json>\n");
  console.error("Get the key from:");
  console.error("  Firebase Console → Project Settings → Service Accounts → Generate new private key\n");
  process.exit(1);
}

let key;
try {
  key = JSON.parse(fs.readFileSync(keyPath, "utf8"));
} catch (e) {
  console.error("Could not read key file:", e.message);
  process.exit(1);
}

process.stdout.write("Authenticating... ");
const token = await getAccessToken(key);
console.log("done");

process.stdout.write("Applying CORS to bucket... ");
const result = await applyCors(token);
console.log("done\n");

console.log("CORS configured successfully!");
console.log("  Bucket :", BUCKET);
console.log("  Origins : *  (all)");
console.log("  Methods : GET, HEAD, POST, PUT, DELETE");
console.log("  Headers :", result.cors?.[0]?.responseHeader?.join(", "));
