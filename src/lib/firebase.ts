import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { initializeFirestore, getFirestore, doc, getDocFromServer, setLogLevel } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Configure log level to avoid verbose connection retry warnings
try {
  setLogLevel('error');
} catch {
  // Ignore in environments where setLogLevel is unavailable
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

let firestoreInstance;
try {
  firestoreInstance = initializeFirestore(
    app,
    {
      experimentalForceLongPolling: true,
      ignoreUndefinedProperties: true,
    },
    firebaseConfig.firestoreDatabaseId
  );
} catch {
  firestoreInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export const db = firestoreInstance;
export const auth = getAuth(app);

// Attempt anonymous sign-in to populate auth state if permitted
try {
  signInAnonymously(auth).catch(() => {
    // Graceful fallback if anonymous auth provider is disabled in Firebase console
  });
} catch {
  // Ignore synchronous error
}

export async function testFirebaseConnection() {
  try {
    await getDocFromServer(doc(db, '_connection_test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline, using local cache state.');
    }
  }
}


