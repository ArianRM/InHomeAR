import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../../infrastructure/firebase/firebaseApp";
import { User } from "../../../domain/entities/User";

const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-credential":     "Email o contraseña incorrectos.",
  "auth/wrong-password":         "Email o contraseña incorrectos.",
  "auth/user-not-found":         "No existe una cuenta con ese email.",
  "auth/email-already-in-use":   "Ya existe una cuenta con ese email.",
  "auth/weak-password":          "La contraseña debe tener al menos 6 caracteres.",
  "auth/invalid-email":          "El formato del email no es válido.",
  "auth/too-many-requests":      "Demasiados intentos fallidos. Intenta más tarde.",
  "auth/network-request-failed": "Error de red. Verifica tu conexión.",
  "auth/user-disabled":          "Esta cuenta ha sido deshabilitada.",
};

function mapError(err: unknown): Error {
  if (err instanceof FirebaseError) {
    const msg = AUTH_ERRORS[err.code] ?? err.message;
    return new Error(msg);
  }
  return err instanceof Error ? err : new Error("Error desconocido.");
}

export class FirebaseAuthDataSource {
  async loginWithEmail(email: string, password: string): Promise<User> {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return this._map(cred.user);
    } catch (err) {
      throw mapError(err);
    }
  }

  async registerWithEmail(name: string, email: string, password: string): Promise<User> {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      // Match the real Firestore users schema: fullName + email only
      await setDoc(doc(db, "users", cred.user.uid), { fullName: name, email });
      return {
        id: cred.user.uid,
        name,
        email,
        defaultStyle: "Moderno",
        unit: "meters",
      };
    } catch (err) {
      throw mapError(err);
    }
  }

  async loginWithGoogle(): Promise<User> {
    throw new Error(
      "Google Sign-In no está disponible. Usa email y contraseña.",
    );
  }

  async logout(): Promise<void> {
    await signOut(auth);
  }

  // Wraps onAuthStateChanged so Firebase can rehydrate the token from cache
  // before we declare "no user". auth.currentUser alone can be null on cold start.
  async getCurrentUser(): Promise<User | null> {
    return new Promise((resolve) => {
      const unsub = onAuthStateChanged(auth, (fbUser) => {
        unsub();
        resolve(fbUser ? this._map(fbUser) : null);
      });
    });
  }

  private _map(fbUser: any): User {
    const user: User = {
      id: fbUser.uid,
      name: fbUser.displayName ?? fbUser.email?.split("@")[0] ?? "Usuario",
      email: fbUser.email ?? "",
      defaultStyle: "Moderno",
      unit: "meters",
    };
    if (fbUser.photoURL) user.photoUrl = fbUser.photoURL;
    return user;
  }
}
