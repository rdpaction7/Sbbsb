import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, type Firestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

// Initialize Firebase App and Auth independently from Firestore reachability
// so a temporary Firestore outage never prevents login/signup from initializing.
try {
  appInstance = initializeApp(firebaseConfig);
  authInstance = getAuth(appInstance);
} catch (error) {
  console.error('Firebase Auth initialization error:', error);
}

try {
  if (appInstance) {
    dbInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
  }
} catch (error) {
  console.error('Firestore initialization error:', error);
}

export const firebaseApp = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const firebaseProjectId = firebaseConfig.projectId;
export const firestoreDatabaseId = firebaseConfig.firestoreDatabaseId;

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid ?? null,
      email: auth?.currentUser?.email ?? null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId ?? null,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFirestoreErrorMessage(
  error: unknown,
  fallback = 'Unable to sync with Firestore.'
): string {
  const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : fallback;
  if (!raw) return fallback;
  if (raw.startsWith('{') && raw.includes('"error":')) {
    try {
      const parsed = JSON.parse(raw) as { error?: string; path?: string | null };
      if (parsed.error) {
        return parsed.path ? `${parsed.error} (${parsed.path})` : parsed.error;
      }
    } catch {
      // fall through
    }
  }
  return raw;
}

export async function testFirestoreConnection(): Promise<{ ok: boolean; message?: string }> {
  if (!db) {
    return { ok: false, message: 'Firestore client is not initialized.' };
  }
  try {
    await getDocFromServer(doc(db, 'skillCategories', 'connection-check'));
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('the client is offline')) {
      return { ok: false, message: 'Firestore appears offline or unreachable. Check network or Firebase configuration.' };
    }
    // Permission errors or not-found still prove server reachability
    return { ok: true };
  }
}
