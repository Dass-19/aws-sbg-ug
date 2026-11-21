import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  onIdTokenChanged,
} from '@/services/firebase';
import { hackathonApi } from '@/services/hackathonApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const tokenRef = useRef(null);
  const syncedUidRef = useRef(null);
  const devSessionEpochRef = useRef(0);

  // Sync token and backend profile
  const syncWithBackend = async (idToken) => {
    try {
      const profile = await hackathonApi.syncUser(idToken);
      tokenRef.current = idToken;
      setToken(idToken);
      setUserProfile(profile);
      return profile;
    } catch (err) {
      if (err?.status === 403 || err?.status === 401) {
        syncedUidRef.current = null;
        tokenRef.current = null;
        setUser(null);
        setUserProfile(null);
        setToken(null);
        signOut(auth).catch(() => {});
        throw err;
      }
      tokenRef.current = idToken;
      setToken(idToken);
      console.warn('Backend sync fallback or backend offline:', err);
      return null;
    }
  };

  useEffect(() => {
    let active = true;

    if (!import.meta.env.DEV) {
      localStorage.removeItem('sbg_dev_session');
    } else {
      const savedDev = localStorage.getItem('sbg_dev_session');
      if (savedDev) {
        try {
          const parsed = JSON.parse(savedDev);
          const epoch = devSessionEpochRef.current;
          tokenRef.current = parsed.token || null;
          setUser(parsed.user);
          setUserProfile(parsed.profile);
          setToken(parsed.token);
          setLoading(false);
          if (parsed.token) {
            hackathonApi.syncUser(parsed.token)
              .then((fresh) => {
                if (!active || epoch !== devSessionEpochRef.current) return;
                setUserProfile(fresh);
                localStorage.setItem(
                  'sbg_dev_session',
                  JSON.stringify({ ...parsed, profile: fresh })
                );
              })
              .catch((err) => {
                if (!active || epoch !== devSessionEpochRef.current) return;
                if (err?.status === 401 || err?.status === 403) {
                  localStorage.removeItem('sbg_dev_session');
                  tokenRef.current = null;
                  setUser(null);
                  setUserProfile(null);
                  setToken(null);
                }
              });
          }
          return () => {
            active = false;
          };
        } catch {
          localStorage.removeItem('sbg_dev_session');
        }
      }
    }

    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      if (!active) return;
      if (firebaseUser && firebaseUser.emailVerified) {
        try {
          const idToken = await firebaseUser.getIdToken();
          if (!active) return;
          tokenRef.current = idToken;
          // Evita re-disparar useEffect([token]) en paginas [contenido retirado]te rotaciones de 60 min
          if (syncedUidRef.current !== firebaseUser.uid) {
            syncedUidRef.current = firebaseUser.uid;
            setUser(firebaseUser);
            await syncWithBackend(idToken);
          }
        } catch (err) {
          console.warn('Error syncing Firebase session:', err);
        }
      } else {
        syncedUidRef.current = null;
        tokenRef.current = null;
        setUser(null);
        setUserProfile(null);
        setToken(null);
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      syncedUidRef.current = result.user.uid;
      await syncWithBackend(idToken);
      return result.user;
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email, password) => {
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (!result.user.emailVerified) {
        await signOut(auth).catch(() => {});
        syncedUidRef.current = null;
        tokenRef.current = null;
        setUser(null);
        setUserProfile(null);
        setToken(null);
        throw new Error(
          'Tu correo aún no está verificado. Revisa tu bandeja de entrada o spam antes de iniciar sesión.'
        );
      }
      const idToken = await result.user.getIdToken(true);
      syncedUidRef.current = result.user.uid;
      await syncWithBackend(idToken);
      return result.user;
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email, password, fullName) => {
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (fullName?.trim()) {
        await updateProfile(result.user, { displayName: fullName.trim() });
      }
      await sendEmailVerification(result.user);
      await signOut(auth).catch(() => {});
      setUser(null);
      setUserProfile(null);
      setToken(null);
      return { emailVerificationSent: true, email: result.user.email };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  // Development fast role simulator (bypasses Firebase external credentials)
  const devLogin = async (roleOrEmail = 'participant', explicitRole = null) => {
    if (!import.meta.env.DEV) {
      throw new Error('El modo Sandbox solo está disponible en entorno de desarrollo.');
    }
    devSessionEpochRef.current += 1;
    // Robustly determine role whether called as devLogin('judge') or devLogin('email', 'judge')
    const role = explicitRole || (['organizer', 'judge', 'admin', 'participant'].includes(roleOrEmail) ? roleOrEmail : 'participant');
    const mockEmail = explicitRole ? roleOrEmail : `${role}@ug.edu.ec`;
    const mockUid = `dev_${role}_ug_static`;
    const mockName =
      role === 'organizer'
        ? 'Organizador Staff SBG'
        : role === 'judge'
        ? 'Jurado Experto Cloud'
        : 'Participante Hacker';
    const mockToken = `dev:${mockUid}:${mockEmail}:${mockName}:${role}`;

    setLoading(true);
    try {
      const profile = await hackathonApi.syncUser(mockToken);
      const devState = {
        user: { uid: mockUid, email: mockEmail, displayName: mockName },
        profile,
        token: mockToken,
      };
      localStorage.setItem('sbg_dev_session', JSON.stringify(devState));
      setUser(devState.user);
      setUserProfile(profile);
      setToken(mockToken);
    } catch (err) {
      if (err?.status) {
        localStorage.removeItem('sbg_dev_session');
        setUser(null);
        setUserProfile(null);
        setToken(null);
        throw new Error(
          err.status === 401
            ? 'El backend rechazó la sesión Sandbox (401). Arranca el backend local con ENVIRONMENT=development.'
            : err.message || 'Error al iniciar sesión Sandbox'
        );
      }
      console.warn('Dev login fallback to offline mock profile:', err);
      // Local offline fallback ONLY when backend is unreachable (no HTTP status)
      const mockProfile = {
        id: '0192e212-0000-7000-8000-000000000001',
        email: mockEmail,
        full_name: mockName,
        role: role,
        qr_code_hash: 'mock_qr_hash_123456789',
        checked_in: false,
      };
      const devState = {
        user: { uid: mockUid, email: mockEmail, displayName: mockName },
        profile: mockProfile,
        token: mockToken,
      };
      localStorage.setItem('sbg_dev_session', JSON.stringify(devState));
      setUser(devState.user);
      setUserProfile(mockProfile);
      setToken(mockToken);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    devSessionEpochRef.current += 1;
    syncedUidRef.current = null;
    tokenRef.current = null;
    localStorage.removeItem('sbg_dev_session');
    setUser(null);
    setUserProfile(null);
    setToken(null);
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        token,
        loading,
        isAuthenticated: !!token,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        logout,
        devLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
