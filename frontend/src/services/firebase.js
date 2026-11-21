/**
 * Firebase Client SDK Configuration (GCP Identity Platform).
 */
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
  browserSessionPersistence,
  browserPopupRedirectResolver,
  setPersistence,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  linkWithPopup,
  reauthenticateWithPopup,
  linkWithCredential,
  getAdditionalUserInfo,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  onAuthStateChanged,
  onIdTokenChanged,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyMockKeyForDevelopmentOnly123456",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "sbg-hackathon.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "sbg-hackathon",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "sbg-hackathon.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456",
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

let auth;
try {
  auth = initializeAuth(app, {
    persistence: [browserLocalPersistence, browserSessionPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
  });
} catch {
  // HMR o instancia ya inicializada
  auth = getAuth(app);
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const githubProvider = new GithubAuthProvider();
githubProvider.addScope('user:email');

let preloadedPopupHints = false;

/**
 * Precarga DNS/TLS y el iframe de Firebase Auth al abrir el modal (Plan 004 3.1 / L1).
 */
export function preloadAuthPopup() {
  if (typeof document === 'undefined' || preloadedPopupHints) return;
  preloadedPopupHints = true;

  const origins = [
    'https://apis.google.com',
    'https://accounts.google.com',
    `https://${firebaseConfig.authDomain}`,
  ];
  for (const href of origins) {
    if (!document.querySelector(`link[rel="preconnect"][href="${href}"]`)) {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = href;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    }
  }

  try {
    browserPopupRedirectResolver._initialize?.(auth);
  } catch {
    // Fallback silencioso si la API interna cambia entre versiones del SDK
  }
}

/**
 * Traduce códigos de error de Firebase Auth a mensajes claros en español (S8/S10).
 * Devuelve `null` para cancelaciones explícitas del usuario (sin banner de error).
 */
export function getFirebaseAuthErrorMessage(err, fallback = 'Error en la autenticación.') {
  if (!err) return fallback;
  const code = err.code || '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return null;
  }

  const map = {
    'auth/popup-blocked':
      'Tu navegador bloqueó la ventana emergente. Permite ventanas emergentes para este sitio e inténtalo de nuevo.',
    'auth/network-request-failed':
      'Sin conexión con el servicio de autenticación. Revisa tu conexión e inténtalo de nuevo.',
    'auth/account-exists-with-different-credential':
      'Ya existe una cuenta registrada con ese correo usando otro método. Inicia sesión primero con Google o tu correo para vincular GitHub.',
    'auth/credential-already-in-use':
      'Esa cuenta de GitHub ya está vinculada a otro usuario.',
    'auth/provider-already-linked':
      'Tu cuenta de GitHub ya está vinculada.',
    'auth/invalid-credential': 'Correo o contraseña incorrectos.',
    'auth/wrong-password': 'Correo o contraseña incorrectos.',
    'auth/user-not-found': 'Correo o contraseña incorrectos.',
    'auth/invalid-email': 'El formato del correo electrónico no es válido.',
    'auth/email-already-in-use':
      'Ese correo ya está registrado. Inicia sesión o restablece tu contraseña.',
    'auth/weak-password': 'La contraseña debe tener al menos 8 caracteres.',
    'auth/too-many-requests':
      'Demasiados intentos seguidos. Espera unos minutos antes de volver a intentarlo.',
    'auth/operation-not-allowed':
      'Este método de inicio de sesión no está habilitado en este momento.',
    'auth/requires-recent-login':
      'Por seguridad, cierra sesión y vuelve a iniciar sesión antes de vincular otro proveedor.',
  };

  if (map[code]) return map[code];
  if (!code && err.message) return err.message;
  if (err.status && err.message) return err.message;

  console.warn('Firebase Auth error code:', code || err.message);
  return fallback;
}

export {
  auth,
  googleProvider,
  githubProvider,
  GithubAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  signInWithPopup,
  linkWithPopup,
  reauthenticateWithPopup,
  linkWithCredential,
  getAdditionalUserInfo,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  onAuthStateChanged,
  onIdTokenChanged,
};
