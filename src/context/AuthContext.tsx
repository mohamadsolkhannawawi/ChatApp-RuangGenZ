import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from 'react';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { loadUserSession, clearUserSession } from '@services/MMKVStorage';

// Tipe User kita sekarang bisa berupa objek JSON dari MMKV atau objek live Firebase
type User = (FirebaseAuthTypes.User | object) | null;

interface AuthContextType {
  user: User;
  initializing: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    // Coba load dari MMKV untuk auto-login cepat
    const session = loadUserSession();
    if (session) {
      console.log('[AuthContext] Sesi dimuat dari MMKV.');
      setUser(session as User);
    }

    // Listener Firebase adalah sumber kebenaran utama
    const subscriber = auth().onAuthStateChanged(firebaseUser => {
      const sessionFromMMKV = loadUserSession();

      if (firebaseUser) {
        // Jika ada user dari Firebase, gabungkan dengan data dari MMKV
        // untuk mendapatkan data yang paling lengkap (termasuk fullName, username, dll).
        const combinedUser = {
          ...sessionFromMMKV, // Data dari MMKV (mungkin punya fullName)
          ...firebaseUser, // Data live dari Firebase (paling update)
        };
        setUser(combinedUser);
        console.log(
          '[AuthContext] Listener Firebase mengonfirmasi user, data digabung.',
        );
      } else {
        // Firebase bilang tidak ada user (logout / sesi hangus)
        console.log('[AuthContext] Listener Firebase: tidak ada user.');
        clearUserSession(); // Bersihkan MMKV
        setUser(null); // Set state
      }

      if (initializing) {
        setInitializing(false);
      }
    });

    return subscriber; // Unsubscribe
  }, []); // Hanya jalankan sekali saat mount

  const value = {
    user,
    initializing,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom Hook (tidak berubah)
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};
