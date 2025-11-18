// File: src/screens/LoginScreen.tsx

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Formik } from 'formik';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AuthStackParamList } from '@types/navigation';
import { LoginSchema } from '@utils/validation';
import { COLORS } from '@constants/colors';
import { useAuth } from '@context/AuthContext';

import CustomInput from '@components/CustomInput';
import StyledButton from '@components/StyledButton';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login } = useAuth();
  // ... (fungsi handleLogin tetap sama persis)
  const handleLogin = async (
    values: any,
    { setSubmitting }: { setSubmitting: (isSubmitting: boolean) => void },
  ) => {
    setSubmitting(true);
    try {
      // 1. Login ke Firebase Auth
      const userCredential = await auth().signInWithEmailAndPassword(
        values.email,
        values.password,
      );
      const authUser = userCredential.user;

      // 2. Ambil data dari Firestore (termasuk username & fullName)
      const userDoc = await firestore()
        .collection('users')
        .doc(authUser.uid)
        .get();

      if (!userDoc.exists) {
        await auth().signOut();
        throw new Error('Data pengguna tidak ditemukan di database.');
      }
      const userData = userDoc.data();

      // 3. Gabungkan data Auth dan Firestore
      const sessionData = {
        ...authUser.toJSON(),
        ...userData,
        displayName: userData?.displayName || authUser.displayName, // Tambahkan fallback
      };

      // 4. Simpan sesi LENGKAP ke MMKV
      // Pastikan createdAt adalah nilai yang bisa di-serialisasi sebelum disimpan
      if (
        sessionData.createdAt &&
        typeof sessionData.createdAt.toDate === 'function'
      ) {
        sessionData.createdAt = sessionData.createdAt.toDate().toISOString();
      } else if (sessionData.createdAt instanceof Date) {
        sessionData.createdAt = sessionData.createdAt.toISOString();
      }
      login(sessionData); // Ganti saveUserSession dengan login dari context
      console.log('[Login] Sesi disimpan ke MMKV.');
    } catch (error: any) {
      console.error('[Login] Gagal:', error);
      let errorMessage = 'Email atau password Anda salah.';
      if (
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/invalid-credential'
      ) {
        errorMessage = 'Email atau password Anda salah.';
      } else {
        errorMessage = error.message;
      }
      Alert.alert('Login Gagal', errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>Z</Text>
          </View>

          <Text style={styles.title}>Ruang GenZ</Text>
          <Text style={styles.subtitle}>
            Welcome back to Ruang GenZ! Let's continue the fun!
          </Text>

          <Formik
            initialValues={{ email: '', password: '' }}
            validationSchema={LoginSchema}
            onSubmit={handleLogin}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              errors,
              touched,
              isSubmitting,
            }) => (
              <View style={styles.formContainer}>
                <CustomInput
                  placeholder="Email"
                  iconName="mail-outline"
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  value={values.email}
                  error={errors.email}
                  touched={touched.email}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <CustomInput
                  placeholder="Password"
                  iconName="lock-closed-outline"
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  value={values.password}
                  error={errors.password}
                  touched={touched.password}
                  secureTextEntry
                />
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert('Fitur', 'Fitur Lupa Password belum dibuat.')
                  }
                >
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>

                <StyledButton
                  title="Sign In"
                  onPress={handleSubmit as any}
                  loading={isSubmitting}
                />
              </View>
            )}
          </Formik>

          <Text style={styles.orText}>or</Text>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.linkText}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.backgroundLight,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 32,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
  logoText: {
    color: COLORS.white,
    fontSize: 48,
    fontWeight: 'bold',
    fontFamily: 'serif',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'center',
    fontFamily: 'serif', // Samakan font dengan logo
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: 'normal',
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  formContainer: {
    width: '100%',
  },
  forgotText: {
    fontSize: 14,
    color: COLORS.primary,
    textAlign: 'right',
    marginBottom: 20,
    fontWeight: '600',
  },
  orText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginVertical: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  linkText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
