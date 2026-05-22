import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { CLIENT_ENV } from "./env.js";
const firebaseConfig = {
  apiKey: CLIENT_ENV.VITE_FIREBASE_API_KEY,
  authDomain: CLIENT_ENV.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: CLIENT_ENV.VITE_FIREBASE_PROJECT_ID,
  storageBucket: CLIENT_ENV.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: CLIENT_ENV.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: CLIENT_ENV.VITE_FIREBASE_APP_ID
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);
var stdin_default = app;
export {
  auth,
  db,
  storage,
  stdin_default as default
};
