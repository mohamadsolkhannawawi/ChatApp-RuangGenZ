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
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AuthStackParamList } from '@types/navigation';
import { RegisterSchema } from '@utils/validation';
import { COLORS } from '@constants/colors';
import { useAuth } from '@context/AuthContext';

import CustomInput from '@components/CustomInput';
import StyledButton from '@components/StyledButton';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { login } = useAuth();
  const handleRegister = async (
    values: any,
    { setSubmitting }: { setSubmitting: (isSubmitting: boolean) => void },
  ) => {
    setSubmitting(true);
    let authUser: FirebaseAuthTypes.User | null = null;

    try {
      // 1. Buat user di Firebase Auth DULU
      const userCredential = await auth().createUserWithEmailAndPassword(
        values.email,
        values.password,
      );
      authUser = userCredential.user;
      // Set displayName di profile Firebase Auth supaya tampil di header
      try {
        await authUser.updateProfile({ displayName: values.fullName });
        console.log('[Register] displayName diupdate di Auth.');
      } catch (updErr) {
        console.warn('[Register] Gagal update displayName di Auth:', updErr);
      }
      console.log(
        '[Register] User berhasil dibuat di Auth. UID:',
        authUser.uid,
      );

      // 2. SEKARANG cek apakah username unik
      const usernameLower = values.username.toLowerCase();
      const usernameQuery = await firestore()
        .collection('users')
        .where('username', '==', usernameLower)
        .get();

      if (!usernameQuery.empty) {
        throw {
          code: 'firestore/username-taken',
          message: 'Username sudah digunakan. Silakan pilih yang lain.',
        };
      }

      // 3. Jika unik, lanjutkan simpan data
      // Ambil FieldValue runtime jika tersedia. FirebaseFirestoreTypes adalah tipe TS
      // dan tidak ada pada runtime, jadi akses via (firestore as any).FieldValue
      const FieldValueRuntime = (firestore as any).FieldValue;
      const createdAtValue =
        FieldValueRuntime &&
        typeof FieldValueRuntime.serverTimestamp === 'function'
          ? FieldValueRuntime.serverTimestamp()
          : new Date(); // fallback: gunakan timestamp client jika FieldValue tidak tersedia

      const userData = {
        uid: authUser.uid,
        email: values.email,
        fullName: values.fullName,
        username: usernameLower,
        createdAt: createdAtValue, // FieldValue.serverTimestamp() atau new Date()
        displayName: values.fullName || values.username, // Fallback ke username jika fullName kosong
      };
      await firestore().collection('users').doc(authUser.uid).set(userData);
      console.log('[Register] Data pengguna disimpan di Firestore.');

      // 4. Gabungkan dan simpan sesi MMKV
      const sessionData = { ...authUser.toJSON(), ...userData };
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
    } catch (error: any) {
      console.error('[Register] Gagal:', error);
      if (error.code === 'firestore/username-taken') {
        Alert.alert('Registrasi Gagal', error.message);
        if (authUser) {
          try {
            await authUser.delete();
            console.log('[Register] Rollback: Akun auth berhasil dihapus.');
          } catch (deleteError) {
            console.error('[Register] Gagal rollback hapus auth:', deleteError);
          }
        }
      } else if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Registrasi Gagal', 'Alamat email ini sudah terdaftar.');
      } else {
        Alert.alert('Registrasi Gagal', error.message || 'Terjadi kesalahan.');
      }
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
            Join Ruang GenZ and start your global conversation journey!
          </Text>

          <Formik
            initialValues={{
              fullName: '',
              username: '',
              email: '',
              password: '',
              confirmPassword: '',
            }}
            validationSchema={RegisterSchema}
            onSubmit={handleRegister}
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
                  placeholder="Full Name"
                  iconName="person-outline"
                  onChangeText={handleChange('fullName')}
                  onBlur={handleBlur('fullName')}
                  value={values.fullName}
                  error={errors.fullName}
                  touched={touched.fullName}
                  autoCapitalize="words"
                />
                <CustomInput
                  placeholder="User Name"
                  iconName="at-outline"
                  onChangeText={handleChange('username')}
                  onBlur={handleBlur('username')}
                  value={values.username}
                  error={errors.username}
                  touched={touched.username}
                  autoCapitalize="none"
                />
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
                <CustomInput
                  placeholder="Confirm Password"
                  iconName="lock-closed-outline"
                  onChangeText={handleChange('confirmPassword')}
                  onBlur={handleBlur('confirmPassword')}
                  value={values.confirmPassword}
                  error={errors.confirmPassword}
                  touched={touched.confirmPassword}
                  secureTextEntry
                />

                <StyledButton
                  title="Sign Up"
                  onPress={handleSubmit as any}
                  loading={isSubmitting}
                />
              </View>
            )}
          </Formik>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}>Sign in</Text>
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
    fontSize: 16, // Sesuaikan ukuran untuk teks baru
    fontWeight: 'normal', // Buat teks tidak terlalu tebal
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  formContainer: {
    width: '100%',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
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

export default RegisterScreen;
