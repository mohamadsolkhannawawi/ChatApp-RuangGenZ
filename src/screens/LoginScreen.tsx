import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  SafeAreaView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '@types/navigation';
import firestore from '@react-native-firebase/firestore'; // <-- Impor ini
import { saveUserSession } from '@services/MMKVStorage';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Email dan password harus diisi.');
      return;
    }
    setLoading(true);
    try {
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      const authUser = userCredential.user;
      // Ambil data dari Firestore
      const userDoc = await firestore()
        .collection('users')
        .doc(authUser.uid)
        .get();
      if (!userDoc.exists) {
        // Jika user ada di Auth tapi tidak di Firestore, tetap login-kan
        // tapi log error. Anda bisa menangani ini lebih baik nanti.
        console.warn(
          '[Login] User ada di Auth tapi data tidak ada di Firestore.',
        );
      }
      const userData = userDoc.data() || { email: authUser.email }; // Fallback

      // Gabungkan data
      const sessionData = { ...authUser.toJSON(), ...userData };

      // Simpan ke MMKV
      saveUserSession(sessionData);
      console.log('[Login] Sesi disimpan ke MMKV.');
      // AuthContext akan otomatis mendeteksi login ini
    } catch (error: any) {
      console.error('[Login] Gagal:', error);
      Alert.alert('Login Gagal', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Selamat Datang</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Button
          title={loading ? 'Loading...' : 'Login'}
          onPress={handleLogin}
          disabled={loading}
        />
        <TouchableOpacity
          style={styles.link}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.linkText}>Belum punya akun? Register</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1, justifyContent: 'center', padding: 20 },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  link: { marginTop: 20 },
  linkText: { color: 'blue', textAlign: 'center' },
});

export default LoginScreen;
