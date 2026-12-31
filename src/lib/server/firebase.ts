import type { App } from "firebase-admin/app";
import type { Firestore } from "firebase-admin/firestore";
import type { Storage } from "firebase-admin/storage";

export function isFirebaseConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY &&
      process.env.FIREBASE_STORAGE_BUCKET
  );
}

let cachedApp: App | null = null;

/**
 * Dynamically imports firebase-admin (excluding unused firebase-admin/auth which pulls in ESM-only `jose`)
 * only when Firebase credentials are configured, avoiding ERR_REQUIRE_ESM on Vercel serverless.
 */
export async function getFirebaseAdmin(): Promise<{
  app: App;
  db: Firestore;
  storage: Storage;
} | null> {
  if (!isFirebaseConfigured()) {
    return null;
  }

  try {
    const [{ cert, getApps, initializeApp }, { getFirestore }, { getStorage }] =
      await Promise.all([
        import("firebase-admin/app"),
        import("firebase-admin/firestore"),
        import("firebase-admin/storage"),
      ]);

    if (!cachedApp) {
      const existing = getApps();
      if (existing.length > 0) {
        cachedApp = existing[0];
      } else {
        const privateKey = process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n");
        cachedApp = initializeApp({
          credential: cert({
            projectId: process.env.FIREBASE_PROJECT_ID!,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
            privateKey,
          }),
          storageBucket: process.env.FIREBASE_STORAGE_BUCKET!,
        });
      }
    }

    return {
      app: cachedApp,
      db: getFirestore(cachedApp),
      storage: getStorage(cachedApp),
    };
  } catch (err) {
    console.error("Failed to initialize Firebase Admin SDK:", err);
    return null;
  }
}
