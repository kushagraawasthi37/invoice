/**
 * context.ts
 * Replaces Manus SDK auth with JWT cookie verification.
 * Reads the session cookie, verifies it with JWT_SECRET, loads user from DB.
 */
import { parse as parseCookieHeader } from "cookie";
import { jwtVerify } from "jose";
import { getUserByOpenId } from "../db.js";
import { ENV } from "./env.js";
import { COOKIE_NAME } from "../../shared/const.js";
async function getUserFromRequest(req) {
  try {
    const cookieHeader = req.headers.cookie ?? "";
    const cookies = parseCookieHeader(cookieHeader);
    const token = cookies[COOKIE_NAME];
    if (!token) return null;
    const secret = new TextEncoder().encode(ENV.cookieSecret);
    const { payload } = await jwtVerify(token, secret);
    const openId = payload.openId;
    if (!openId) return null;
    const user = await getUserByOpenId(openId);
    return user ?? null;
  } catch {
    return null;
  }
}
export async function createContext(opts) {
  const user = await getUserFromRequest(opts.req);
  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
