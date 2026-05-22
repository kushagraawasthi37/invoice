import crypto from "crypto";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { getDb } from "./db.js";
import { users } from "../drizzle/schema.js";
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
const KEY_LEN = 64;
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LEN, SCRYPT_PARAMS, (err, derived) => {
      if (err) reject(err);
      else resolve(derived);
    });
  });
  return `${salt}:${hash.toString("hex")}`;
}
async function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LEN, SCRYPT_PARAMS, (err, buf) => {
      if (err) reject(err);
      else resolve(buf);
    });
  });
  const hashBuf = Buffer.from(hash, "hex");
  if (derived.length !== hashBuf.length) return false;
  return crypto.timingSafeEqual(derived, hashBuf);
}
async function getUserByEmail(email) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
  return result[0];
}
async function registerUser(opts) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const email = opts.email.toLowerCase().trim();
  const existing = await getUserByEmail(email);
  if (existing) throw new Error("An account with that email already exists.");
  const passwordHash = await hashPassword(opts.password);
  const openId = `email:${nanoid(21)}`;
  await db.insert(users).values({
    openId,
    name: opts.name.trim(),
    email,
    passwordHash,
    loginMethod: "email",
    lastSignedIn: /* @__PURE__ */ new Date()
  });
  const created = await getUserByEmail(email);
  if (!created) throw new Error("Failed to create user");
  return created;
}
async function loginUser(opts) {
  const email = opts.email.toLowerCase().trim();
  const user = await getUserByEmail(email);
  const INVALID = "Invalid email or password.";
  if (!user) throw new Error(INVALID);
  if (!user.passwordHash) throw new Error(INVALID);
  const valid = await verifyPassword(opts.password, user.passwordHash);
  if (!valid) throw new Error(INVALID);
  const db = await getDb();
  if (db) {
    await db.update(users).set({ lastSignedIn: /* @__PURE__ */ new Date() }).where(eq(users.id, user.id));
  }
  return user;
}
export {
  getUserByEmail,
  hashPassword,
  loginUser,
  registerUser,
  verifyPassword
};
