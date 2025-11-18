import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from 'react';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import {
  loadUserSession,
  clearUserSession,
  saveUserSession,
} from '@services/MMKVStorage';
import { UserData } from '@types/data';

type User = UserData | null;

interface AuthContextType {
  user: User;
  loading: boolean;
  login: (sessionData: UserData) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(firebaseUser => {
      if (firebaseUser) {
        const session = loadUserSession();
        if (session) {
          setUser(session);
        }
      } else {
        clearUserSession();
        setUser(null);
      }

      setLoading(false);
    });

    return subscriber;
  }, []);

  const login = (sessionData: UserData) => {
    try {
      saveUserSession(sessionData);
      setUser(sessionData);
    } catch (e) {
      console.error('[AuthContext] Gagal menyimpan sesi:', e);
    }
  };

  const logout = async () => {
    try {
      await auth().signOut();
      clearUserSession();
      setUser(null);
    } catch (e) {
      console.error('[AuthContext] Gagal logout:', e);
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};
