import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { initializeAuth, getAuth } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { firebaseConfig } from "./firebaseConfig";

// getReactNativePersistence is exported at runtime from firebase/auth but absent
// from its TypeScript declaration in firebase@12 — pull it via require.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getReactNativePersistence } = require("firebase/auth") as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => unknown;
};

// Guard: only initializeApp + initializeAuth on the first module evaluation.
// On hot-reload the app already exists — use getAuth to get the cached instance.
const isNew = getApps().length === 0;
const app   = isNew ? initializeApp(firebaseConfig) : getApps()[0];

export const db      = getFirestore(app);
export const storage = getStorage(app);
export const auth    = isNew
  ? initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) as any })
  : getAuth(app);
