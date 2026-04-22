import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

const AUTH_TOKEN_KEY = 'auth_token';

type AuthContextValue = {
  token: string | null;
  isReady: boolean;
  isAuthenticated: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function restoreAuth() {
      try {
        const storedToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        if (mounted) {
          setToken(storedToken);
        }
      } finally {
        if (mounted) {
          setIsReady(true);
        }
      }
    }

    void restoreAuth();

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      isReady,
      isAuthenticated: Boolean(token),
      signIn: async (nextToken: string) => {
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        setToken(nextToken);
      },
      signOut: async () => {
        await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
        setToken(null);
      },
    }),
    [isReady, token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
