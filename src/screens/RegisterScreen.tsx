import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { Formik } from 'formik';
import {
  launchImageLibrary,
  ImageLibraryOptions,
} from 'react-native-image-picker';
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
import Avatar from '@components/Avatar';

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
      const userCredential = await auth().createUserWithEmailAndPassword(
        values.email,
        values.password,
      );
      authUser = userCredential.user;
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

      const FieldValueRuntime = (firestore as any).FieldValue;
      const createdAtValue =
        FieldValueRuntime &&
        typeof FieldValueRuntime.serverTimestamp === 'function'
          ? FieldValueRuntime.serverTimestamp()
          : new Date();

      const userData = {
        uid: authUser.uid,
        email: values.email,
        fullName: values.fullName,
        username: usernameLower,
        photoBase64: selectedPhoto || null,
        createdAt: createdAtValue,
        displayName: values.fullName || values.username,
      };
      await firestore().collection('users').doc(authUser.uid).set(userData);
      console.log('[Register] Data pengguna disimpan di Firestore.');

      const sessionData = { ...authUser.toJSON(), ...userData };
      if (
        sessionData.createdAt &&
        typeof sessionData.createdAt.toDate === 'function'
      ) {
        sessionData.createdAt = sessionData.createdAt.toDate().toISOString();
      } else if (sessionData.createdAt instanceof Date) {
        sessionData.createdAt = sessionData.createdAt.toISOString();
      }
      login(sessionData);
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

  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const handlePickPhoto = async () => {
    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      includeBase64: true,
      maxWidth: 800,
      maxHeight: 800,
      quality: 0.8,
    };
    const res = await launchImageLibrary(options);
    if (res.didCancel || !res.assets || res.assets.length === 0) return;
    const base64 = res.assets[0].base64;
    if (base64) setSelectedPhoto(base64);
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
            <Image
              source={require('@assets/logo/logo_app.png')}
              style={{ width: 100, height: 100, marginBottom: 0 }}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.title}>Ruang GenZ</Text>
          <Text style={styles.subtitle}>
            Join Ruang GenZ and start your global conversation journey!
          </Text>

          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <TouchableOpacity onPress={handlePickPhoto}>
              <Avatar size={100} fullName="" photoBase64={selectedPhoto} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handlePickPhoto}
              style={{ marginTop: 12 }}
            >
              <Text
                style={{
                  color: COLORS.primary,
                  fontWeight: '600',
                  fontSize: 14,
                }}
              >
                {selectedPhoto ? 'Change Photo' : 'Tap to Add Photo (optional)'}
              </Text>
            </TouchableOpacity>
          </View>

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
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 8,
    elevation: 0,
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
    fontFamily: 'serif',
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
