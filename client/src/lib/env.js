const rawEnv = import.meta.env;
const clientEnv = {
  VITE_FIREBASE_API_KEY: rawEnv.VITE_FIREBASE_API_KEY,
  VITE_FIREBASE_AUTH_DOMAIN: rawEnv.VITE_FIREBASE_AUTH_DOMAIN,
  VITE_FIREBASE_PROJECT_ID: rawEnv.VITE_FIREBASE_PROJECT_ID,
  VITE_FIREBASE_STORAGE_BUCKET: rawEnv.VITE_FIREBASE_STORAGE_BUCKET,
  VITE_FIREBASE_MESSAGING_SENDER_ID: rawEnv.VITE_FIREBASE_MESSAGING_SENDER_ID,
  VITE_FIREBASE_APP_ID: rawEnv.VITE_FIREBASE_APP_ID,
  VITE_FRONTEND_FORGE_API_KEY: rawEnv.VITE_FRONTEND_FORGE_API_KEY,
  VITE_FRONTEND_FORGE_API_URL: rawEnv.VITE_FRONTEND_FORGE_API_URL,
  VITE_OAUTH_PORTAL_URL: rawEnv.VITE_OAUTH_PORTAL_URL
};
const missingFields = Object.entries(clientEnv).filter(([, value]) => !value).map(([key]) => key);
if (missingFields.length > 0) {
  const plural = missingFields.length > 1 ? "vars" : "var";
  const message = `Missing client environment ${plural}: ${missingFields.join(", ")}`;
  console.error("[Client Env] " + message);
  throw new Error(
    `${message}. Add them to .env or .project-config.json and restart the dev server.`
  );
}
const CLIENT_ENV = clientEnv;
export {
  CLIENT_ENV
};
