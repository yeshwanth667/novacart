import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage';

const AuthContext = createContext(null);
const STORAGE_KEY = 'novacart-auth';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStorage(STORAGE_KEY, null));

  useEffect(() => writeStorage(STORAGE_KEY, session), [session]);

  const value = useMemo(() => ({
    user: session?.user || null,
    token: session?.token || null,
    isAuthenticated: Boolean(session?.token && session?.user),
    signIn: (nextSession) => setSession(nextSession),
    signOut: () => setSession(null),
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
