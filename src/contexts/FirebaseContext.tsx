import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { auth, googleProvider } from '../firebase';

export const DEMO_ACCOUNT = {
  email: 'luqman.demo@kiracukai.my',
  password: 'KiraCukai2025!',
  displayName: 'Luqman Hakim',
  tin: 'IG9000000003',
} as const;

interface FirebaseContextValue {
  user: User | null;
  demoSession: boolean;
  isAuthenticated: boolean;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  authNotice: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function formatFirebaseAuthError(code: string | undefined, fallback: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please verify your credentials or use the demo account.';
    case 'auth/user-not-found':
      return 'No account found for this email. Switch to Create Account or use the demo credentials.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in your Firebase Console. Use the demo credentials or Sign in with Google, or enable Email/Password under Authentication > Sign-in method.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completion.';
    default:
      return fallback;
  }
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [demoSession, setDemoSession] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setDemoSession(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthBusy(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setDemoSession(false);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      setAuthError(formatFirebaseAuthError(code, msg));
    } finally {
      setAuthBusy(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const trimmedEmail = email.trim();
    const isDemoCreds =
      trimmedEmail.toLowerCase() === DEMO_ACCOUNT.email.toLowerCase() &&
      password === DEMO_ACCOUNT.password;

    setAuthBusy(true);
    setAuthError(null);
    setAuthNotice(null);

    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      setDemoSession(false);
    } catch (error) {
      const code = (error as { code?: string })?.code;

      // Auto-provision demo user in Firebase Auth if Email/Password is enabled and user doesn't exist yet
      if (isDemoCreds && (code === 'auth/user-not-found' || code === 'auth/invalid-credential')) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
          await updateProfile(cred.user, { displayName: DEMO_ACCOUNT.displayName });
          setDemoSession(false);
          return;
        } catch (createErr) {
          const createCode = (createErr as { code?: string })?.code;
          if (createCode === 'auth/operation-not-allowed') {
            setDemoSession(true);
            setAuthNotice(
              'Signed into Sandbox Demo Session. Enable Email/Password in Firebase Console to authenticate this demo account with Firebase Auth.'
            );
            return;
          }
          if (createCode === 'auth/email-already-in-use') {
            setAuthError('Incorrect password for demo account.');
            return;
          }
        }
      }

      // If Email/Password provider isn't enabled in Firebase Console yet, allow the exact Demo Account into Sandbox Session
      if (isDemoCreds && code === 'auth/operation-not-allowed') {
        setDemoSession(true);
        setAuthNotice(
          'Signed into Sandbox Demo Session. Enable Email/Password in Firebase Console to authenticate this account via Firebase Auth.'
        );
        return;
      }

      const msg = error instanceof Error ? error.message : 'Unable to sign in.';
      setAuthError(formatFirebaseAuthError(code, msg));
    } finally {
      setAuthBusy(false);
    }
  };

  const registerWithEmail = async (email: string, password: string, displayName?: string) => {
    const trimmedEmail = email.trim();
    setAuthBusy(true);
    setAuthError(null);
    setAuthNotice(null);

    try {
      const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      if (displayName?.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim() });
      }
      try {
        await sendEmailVerification(cred.user);
        setAuthNotice('Account created. A verification email has been sent to your inbox.');
      } catch {
        // Ignore verification email throttling errors
      }
      setDemoSession(false);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      const msg = error instanceof Error ? error.message : 'Unable to create account.';
      setAuthError(formatFirebaseAuthError(code, msg));
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutUser = async () => {
    setAuthBusy(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      setDemoSession(false);
      if (auth.currentUser) {
        await signOut(auth);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign out.';
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const isAuthenticated = Boolean(user || demoSession);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        demoSession,
        isAuthenticated,
        authReady,
        authBusy,
        authError,
        authNotice,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        signOutUser,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebaseAuth(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
