interface FireUser {
  uid: string;
}

interface FireAuth {
  onAuthStateChanged(next: (user: FireUser | null) => void): () => void;
  signInWithEmailAndPassword(email: string, password: string): Promise<unknown>;
  signOut(): Promise<void>;
}

interface FireSnapshot {
  exists: boolean;
  data(): Record<string, unknown> | undefined;
  metadata: { fromCache: boolean; hasPendingWrites: boolean };
}

interface FireDocument {
  set(value: Record<string, unknown>, options: { merge: boolean }): Promise<void>;
  onSnapshot(
    options: { includeMetadataChanges: boolean },
    next: (snapshot: FireSnapshot) => void,
    error: (reason: unknown) => void,
  ): () => void;
}

interface FireTransaction {
  get(ref: FireDocument): Promise<FireSnapshot>;
  set(ref: FireDocument, value: Record<string, unknown>, options: { merge: boolean }): void;
}

interface FireStore {
  collection(path: string): { doc(id: string): FireDocument };
  runTransaction<T>(run: (transaction: FireTransaction) => Promise<T>): Promise<T>;
}

declare const firebase: {
  initializeApp(config: Record<string, string>): unknown;
  auth(): FireAuth;
  firestore(): FireStore;
};
