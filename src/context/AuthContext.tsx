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
import { UserData } from '@types/data'; // Pastikan tipe ini diimpor atau didefinisikan

// Tipe User kita sekarang bisa berupa objek JSON dari MMKV atau objek live Firebase
type User = UserData | null;

interface AuthContextType {
  user: User;
  loading: boolean; // Mengganti nama 'initializing' menjadi 'loading' agar lebih umum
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
    // Listener Firebase adalah sumber kebenaran utama
    const subscriber = auth().onAuthStateChanged(firebaseUser => {
      if (firebaseUser) {
        // User terautentikasi menurut Firebase.
        // Muat data lengkap dari MMKV untuk mendapatkan info tambahan (username, dll).
        const session = loadUserSession();
        // Hanya set user jika data sesi ada, untuk menghindari state yang tidak lengkap.
        if (session) {
          setUser(session);
        }
      } else {
        // User tidak terautentikasi. Bersihkan state dan storage.
        clearUserSession();
        setUser(null);
      }

      setLoading(false); // Sembunyikan loading screen setelah pengecekan pertama selesai.
    });

    return subscriber; // Unsubscribe
  }, []); // Hapus dependensi untuk mencegah infinite loop. Jalankan sekali saja.

  // Fungsi untuk login: simpan sesi DAN update state
  const login = (sessionData: UserData) => {
    try {
      saveUserSession(sessionData);
      setUser(sessionData); // Ini adalah langkah kunci yang hilang
    } catch (e) {
      console.error('[AuthContext] Gagal menyimpan sesi:', e);
    }
  };

  // Fungsi untuk logout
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

// Custom Hook (tidak berubah)
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};
