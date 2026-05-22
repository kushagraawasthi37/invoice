import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
const PROJECT_CONFIG_PATH = path.resolve(
  import.meta.dirname,
  "..",
  "..",
  ".project-config.json"
);
function loadDevProjectConfig() {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }
  if (!fs.existsSync(PROJECT_CONFIG_PATH)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(PROJECT_CONFIG_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.warn("[env] Failed to parse .project-config.json fallback:", error);
    return null;
  }
}
const devProjectConfig = loadDevProjectConfig();
const devFallbackEnv = {
  VITE_APP_ID: devProjectConfig?.secrets?.VITE_APP_ID ?? devProjectConfig?.env_vars?.VITE_APP_ID,
  OAUTH_SERVER_URL: devProjectConfig?.secrets?.OAUTH_SERVER_URL ?? devProjectConfig?.env_vars?.OAUTH_SERVER_URL,
  OWNER_OPEN_ID: devProjectConfig?.secrets?.OWNER_OPEN_ID ?? devProjectConfig?.env_vars?.OWNER_OPEN_ID,
  BUILT_IN_FORGE_API_URL: devProjectConfig?.secrets?.BUILT_IN_FORGE_API_URL ?? devProjectConfig?.env_vars?.BUILT_IN_FORGE_API_URL,
  BUILT_IN_FORGE_API_KEY: devProjectConfig?.secrets?.BUILT_IN_FORGE_API_KEY ?? devProjectConfig?.env_vars?.BUILT_IN_FORGE_API_KEY,
  RESEND_API_KEY: devProjectConfig?.secrets?.RESEND_API_KEY ?? devProjectConfig?.env_vars?.RESEND_API_KEY,
  EMAIL_FROM_ADDRESS: devProjectConfig?.secrets?.EMAIL_FROM_ADDRESS ?? devProjectConfig?.env_vars?.EMAIL_FROM_ADDRESS,
  STRIPE_SECRET_KEY: devProjectConfig?.secrets?.STRIPE_SECRET_KEY ?? devProjectConfig?.env_vars?.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: devProjectConfig?.secrets?.STRIPE_WEBHOOK_SECRET ?? devProjectConfig?.env_vars?.STRIPE_WEBHOOK_SECRET,
  STRIPE_PRO_PRICE_ID: devProjectConfig?.secrets?.STRIPE_PRO_PRICE_ID ?? devProjectConfig?.env_vars?.STRIPE_PRO_PRICE_ID,
  APP_BASE_URL: devProjectConfig?.secrets?.APP_BASE_URL ?? devProjectConfig?.env_vars?.APP_BASE_URL
};
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.preprocess((value) => {
    if (typeof value === "string" && value.length > 0) {
      return Number(value);
    }
    return value;
  }, z.number().int().positive().default(3e3)),
  VITE_APP_ID: z.string().min(1, "VITE_APP_ID is required"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  OAUTH_SERVER_URL: z.string().min(1, "OAUTH_SERVER_URL is required"),
  OWNER_OPEN_ID: z.string().min(1, "OWNER_OPEN_ID is required"),
  BUILT_IN_FORGE_API_URL: z.string().url("BUILT_IN_FORGE_API_URL must be a valid URL"),
  BUILT_IN_FORGE_API_KEY: z.string().min(1, "BUILT_IN_FORGE_API_KEY is required"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM_ADDRESS: z.string().email("EMAIL_FROM_ADDRESS must be a valid email").default("invoices@yourdomain.com"),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PRO_PRICE_ID: z.string().optional(),
  APP_BASE_URL: z.string().url("APP_BASE_URL must be a valid URL").default("http://localhost:3000")
});
const envSource = {
  ...process.env,
  ...Object.fromEntries(
    Object.entries(devFallbackEnv).filter(
      ([key, value]) => !process.env[key] && value !== void 0
    )
  )
};
const parsed = serverEnvSchema.safeParse(envSource);
if (!parsed.success) {
  const issues = parsed.error.issues.map(
    (issue) => `- ${issue.path.join(".")}: ${issue.message}`
  );
  console.error("Environment validation failed:\n" + issues.join("\n"));
  throw new Error("Invalid environment configuration. See logs above.");
}
const ENV = {
  nodeEnv: parsed.data.NODE_ENV,
  port: parsed.data.PORT,
  appId: parsed.data.VITE_APP_ID,
  cookieSecret: parsed.data.JWT_SECRET,
  databaseUrl: parsed.data.DATABASE_URL,
  oAuthServerUrl: parsed.data.OAUTH_SERVER_URL,
  ownerOpenId: parsed.data.OWNER_OPEN_ID,
  isProduction: parsed.data.NODE_ENV === "production",
  forgeApiUrl: parsed.data.BUILT_IN_FORGE_API_URL,
  forgeApiKey: parsed.data.BUILT_IN_FORGE_API_KEY,
  resendApiKey: parsed.data.RESEND_API_KEY ?? "",
  emailFromAddress: parsed.data.EMAIL_FROM_ADDRESS,
  stripeSecretKey: parsed.data.STRIPE_SECRET_KEY ?? "",
  stripeWebhookSecret: parsed.data.STRIPE_WEBHOOK_SECRET ?? "",
  stripeProPriceId: parsed.data.STRIPE_PRO_PRICE_ID ?? "",
  appBaseUrl: parsed.data.APP_BASE_URL
};
export {
  ENV
};
