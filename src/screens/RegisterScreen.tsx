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
import firestore from '@react-native-firebase/firestore';
import { saveUserSession } from '@services/MMKVStorage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '@types/navigation';

// Tipe dari AuthStack
type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Email dan password harus diisi.');
      return;
    }
    setLoading(true);
    try {
      // Buat user di Firebase Auth
      const userCredential = await auth().createUserWithEmailAndPassword(
        email,
        password,
      );
      const authUser = userCredential.user;
      console.log(
        '[Register] User berhasil dibuat di Auth. UID:',
        authUser.uid,
      );

      // Simpan info tambahan di Firestore
      const userData = {
        uid: authUser.uid,
        email: authUser.email,
        displayName: authUser.email?.split('@')[0], // Buat display name default
        createdAt: firestore.FieldValue.serverTimestamp(),
      };
      await firestore().collection('users').doc(authUser.uid).set(userData);
      console.log('[Register] Data pengguna disimpan di Firestore.');

      // Gabungkan data Auth dan Firestore untuk sesi
      const sessionData = { ...authUser.toJSON(), ...userData };

      // Simpan sesi ke MMKV
      saveUserSession(sessionData);
      console.log('[Register] Sesi disimpan ke MMKV.');

      // AuthContext akan otomatis mendeteksi login ini
    } catch (error: any) {
      console.error('[Register] Gagal:', error);
      Alert.alert('Registrasi Gagal', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Buat Akun Baru</Text>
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
          title={loading ? 'Mendaftarkan...' : 'Register'}
          onPress={handleRegister}
          disabled={loading}
        />
        <TouchableOpacity
          style={styles.link}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.linkText}>Sudah punya akun? Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// Styles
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

export default RegisterScreen;
