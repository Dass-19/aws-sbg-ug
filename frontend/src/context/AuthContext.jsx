import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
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
  onIdTokenChanged,
} from '@/services/firebase';
import { hackathonApi } from '@/services/hackathonApi';

const AuthContext = createContext(null);

const STAFF_ROLES = new Set(['organizer', 'judge', 'admin']);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingGithubCredential, setPendingGithubCredential] = useState(null);
  const tokenRef = useRef(null);
  const syncedUidRef = useRef(null);
  const devSessionEpochRef = useRef(0);
  const manualAuthInFlightRef = useRef(false);

  const clearAuthState = () => {
    syncedUidRef.current = null;
    tokenRef.current = null;
    setUser(null);
    setUserProfile(null);
    setToken(null);
  };

  // A2=b: organizadores/jurados/admin usan sesión de navegador (equipos compartidos); participantes local
  const applyRolePersistence = async (role) => {
    try {
      const target = STAFF_ROLES.has(role)
        ? browserSessionPersistence
        : browserLocalPersistence;
      await setPersistence(auth, target);
    } catch {
      // No bloquear login si el navegador restringe almacenamiento
    }
  };

  // Sync token and backend profile (S3: ante 401/403/409 cerrar sesión Firebase y propagar error)
  const syncWithBackend = async (idToken, { extraGithubLogin = null } = {}) => {
    try {
      let profile = await hackathonApi.syncUser(idToken);
      if (extraGithubLogin && profile && profile.github_login !== extraGithubLogin) {
        try {
          profile = await hackathonApi.updateProfile(
            { github_login: extraGithubLogin },
            idToken
          );
        } catch {
          // No fallar el login si la actualización opcional de github_login falla
        }
      }
      tokenRef.current = idToken;
      setToken(idToken);
      setUserProfile(profile);
      await applyRolePersistence(profile?.role);
      return profile;
    } catch (err) {
      if (err?.status === 401 || err?.status === 403 || err?.status === 409) {
        clearAuthState();
        signOut(auth).catch(() => {});
        throw err;
      }
      // Error de red/servidor: no dejar isAuthenticated=true sin perfil (S3)
      clearAuthState();
      throw err;
    }
  };

  const completePendingGithubLinkIfAny = async (firebaseUser) => {
    if (!pendingGithubCredential?.credential || !firebaseUser) return null;
    const expectedEmail = pendingGithubCredential.email;
    const actualEmail = (firebaseUser.email || '').toLowerCase();
    // F7: impedir cross-account linking si el usuario que inicia sesión tiene otro correo
    if (!expectedEmail || !actualEmail || expectedEmail !== actualEmail) {
      setPendingGithubCredential(null);
      return null;
    }
    try {
      const linkResult = await linkWithCredential(firebaseUser, pendingGithubCredential.credential);
      const ghUsername = getAdditionalUserInfo(linkResult)?.username || null;
      setPendingGithubCredential(null);
      return ghUsername;
    } catch (err) {
      setPendingGithubCredential(null);
      console.warn('No se pudo completar la vinculación automática con GitHub:', err?.code || err);
      return null;
    }
  };

  useEffect(() => {
    let active = true;

    if (import.meta.env.DEV) {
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
                  clearAuthState();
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
      if (!active || manualAuthInFlightRef.current) return;
      const hasLinkedGithub = Boolean(
        firebaseUser?.providerData?.some((p) => p.providerId === 'github.com')
      );
      if (firebaseUser && (firebaseUser.emailVerified || hasLinkedGithub)) {
        try {
          const idToken = await firebaseUser.getIdToken();
          if (!active || manualAuthInFlightRef.current) return;
          tokenRef.current = idToken;
          // Evita re-disparar useEffect([token]) en paginas durante rotaciones de 60 min
          if (syncedUidRef.current !== firebaseUser.uid) {
            syncedUidRef.current = firebaseUser.uid;
            setUser(firebaseUser);
            await syncWithBackend(idToken);
          }
        } catch (err) {
          console.warn('Error syncing Firebase session:', err);
        }
      } else {
        clearAuthState();
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // S10: no activar `loading` global durante la espera del popup
  const loginWithGoogle = async () => {
    manualAuthInFlightRef.current = true;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const linkedGh = await completePendingGithubLinkIfAny(result.user);
      const idToken = await result.user.getIdToken(Boolean(linkedGh));
      syncedUidRef.current = result.user.uid;
      setUser(result.user);
      await syncWithBackend(idToken, { extraGithubLogin: linkedGh });
      return result.user;
    } finally {
      manualAuthInFlightRef.current = false;
    }
  };

  // G1/G2/G3/G4: inicio de sesión con GitHub y vinculación ante credential conflict
  const loginWithGithub = async () => {
    manualAuthInFlightRef.current = true;
    try {
      const result = await signInWithPopup(auth, githubProvider);
      const ghUsername = getAdditionalUserInfo(result)?.username || null;
      const idToken = await result.user.getIdToken(true);
      syncedUidRef.current = result.user.uid;
      setUser(result.user);
      await syncWithBackend(idToken, { extraGithubLogin: ghUsername });
      return result.user;
    } catch (err) {
      if (err?.code === 'auth/account-exists-with-different-credential') {
        const cred = GithubAuthProvider.credentialFromError(err);
        const conflictEmail = (err?.customData?.email || '').toLowerCase();
        if (cred && conflictEmail) {
          setPendingGithubCredential({ credential: cred, email: conflictEmail });
        }
      }
      throw err;
    } finally {
      manualAuthInFlightRef.current = false;
    }
  };

  // G1=b: vincular GitHub desde el perfil autenticado (soporta reintento si ya estaba vinculado en Firebase)
  const linkGithubAccount = async () => {
    if (!auth.currentUser) {
      throw new Error('Debes iniciar sesión con Google o correo antes de vincular GitHub.');
    }
    const alreadyLinked = auth.currentUser.providerData?.some(
      (p) => p.providerId === 'github.com'
    );
    let result;
    if (alreadyLinked) {
      result = await reauthenticateWithPopup(auth.currentUser, githubProvider);
    } else {
      try {
        result = await linkWithPopup(auth.currentUser, githubProvider);
      } catch (err) {
        if (err?.code === 'auth/provider-already-linked') {
          result = await reauthenticateWithPopup(auth.currentUser, githubProvider);
        } else {
          throw err;
        }
      }
    }
    const ghUsername = getAdditionalUserInfo(result)?.username || null;
    const idToken = await auth.currentUser.getIdToken(true);
    tokenRef.current = idToken;
    if (ghUsername) {
      const updated = await hackathonApi.updateProfile(
        { github_login: ghUsername },
        idToken
      );
      setUserProfile(updated);
      return updated;
    }
    return userProfile;
  };

  const loginWithEmail = async (email, password) => {
    manualAuthInFlightRef.current = true;
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (!result.user.emailVerified) {
        await signOut(auth).catch(() => {});
        clearAuthState();
        throw new Error(
          'Tu correo aún no está verificado. Revisa tu bandeja de entrada o spam antes de iniciar sesión.'
        );
      }
      const linkedGh = await completePendingGithubLinkIfAny(result.user);
      const idToken = await result.user.getIdToken(true);
      syncedUidRef.current = result.user.uid;
      setUser(result.user);
      await syncWithBackend(idToken, { extraGithubLogin: linkedGh });
      return result.user;
    } finally {
      manualAuthInFlightRef.current = false;
    }
  };

  const registerWithEmail = async (email, password, fullName) => {
    manualAuthInFlightRef.current = true;
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      try {
        if (fullName?.trim()) {
          await updateProfile(result.user, { displayName: fullName.trim() });
        }
        await sendEmailVerification(result.user);
        return { emailVerificationSent: true, email: result.user.email };
      } finally {
        await signOut(auth).catch(() => {});
        clearAuthState();
      }
    } finally {
      manualAuthInFlightRef.current = false;
    }
  };

  const resetPassword = async (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  // Development fast role simulator (eliminado del build de producción por S2)
  const devLogin = async (roleOrEmail = 'participant', explicitRole = null) => {
    if (!import.meta.env.DEV) {
      throw new Error('El modo Sandbox solo está disponible en entorno de desarrollo.');
    }
    devSessionEpochRef.current += 1;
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
      tokenRef.current = mockToken;
      setUser(devState.user);
      setUserProfile(profile);
      setToken(mockToken);
    } catch (err) {
      localStorage.removeItem('sbg_dev_session');
      clearAuthState();
      throw new Error(
        err?.status === 401
          ? 'El backend rechazó la sesión Sandbox (401). Arranca el backend local con ENVIRONMENT=development.'
          : err?.message || 'Error al iniciar sesión Sandbox'
      );
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    devSessionEpochRef.current += 1;
    setPendingGithubCredential(null);
    if (import.meta.env.DEV) {
      localStorage.removeItem('sbg_dev_session');
    }
    clearAuthState();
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
        setUserProfile,
        token,
        loading,
        isAuthenticated: Boolean(token && userProfile),
        hasPendingGithubLink: Boolean(pendingGithubCredential),
        clearPendingGithubLink: () => setPendingGithubCredential(null),
        loginWithGoogle,
        loginWithGithub,
        linkGithubAccount,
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
