import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
} from '@/services/firebase';
import { hackathonApi } from '@/services/hackathonApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync token and backend profile
  const syncWithBackend = async (idToken) => {
    try {
      setToken(idToken);
      const profile = await hackathonApi.syncUser(idToken);
      setUserProfile(profile);
      return profile;
    } catch (err) {
      console.warn('Backend sync fallback or backend offline:', err);
      return null;
    }
  };

  useEffect(() => {
    // Check saved dev session
    const savedDev = localStorage.getItem('sbg_dev_session');
    if (savedDev) {
      try {
        const parsed = JSON.parse(savedDev);
        setUser(parsed.user);
        setUserProfile(parsed.profile);
        setToken(parsed.token);
        setLoading(false);
        // Silently refresh profile in background
        if (parsed.token) {
          hackathonApi.syncUser(parsed.token)
            .then((fresh) => {
              setUserProfile(fresh);
              localStorage.setItem('sbg_dev_session', JSON.stringify({ ...parsed, profile: fresh }));
            })
            .catch(() => {});
        }
        return;
      } catch {
        localStorage.removeItem('sbg_dev_session');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const idToken = await firebaseUser.getIdToken();
          await syncWithBackend(idToken);
        } catch (err) {
          console.error('Error fetching Firebase ID token:', err);
        }
      } else {
        setUser(null);
        setUserProfile(null);
        setToken(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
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
      const idToken = await result.user.getIdToken();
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
      const idToken = await result.user.getIdToken();
      await syncWithBackend(idToken);
      return result.user;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  // Development fast role simulator (bypasses Firebase external credentials)
  const devLogin = async (roleOrEmail = 'participant', explicitRole = null) => {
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
      console.warn('Dev login fallback to offline mock profile:', err);
      // Local offline fallback if backend isn't up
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
