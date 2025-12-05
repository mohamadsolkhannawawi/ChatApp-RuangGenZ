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
  Image,
} from 'react-native';
import { Formik } from 'formik';
import auth, {
  getAuth,
  sendPasswordResetEmail,
} from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AuthStackParamList } from '@types/navigation';
import { LoginSchema } from '@utils/validation';
import { COLORS } from '@constants/colors';
import { useAuth } from '@context/AuthContext';

import CustomInput from '@components/CustomInput';
import StyledButton from '@components/StyledButton';
import StyledAlert from '@components/StyledAlert';
import ResetPasswordModal from '@components/ResetPasswordModal';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login } = useAuth();
  const handleLogin = async (
    values: any,
    { setSubmitting }: { setSubmitting: (isSubmitting: boolean) => void },
  ) => {
    setSubmitting(true);
    try {
      const userCredential = await auth().signInWithEmailAndPassword(
        values.email,
        values.password,
      );
      const authUser = userCredential.user;

      const userDoc = await firestore()
        .collection('users')
        .doc(authUser.uid)
        .get();

      if (!userDoc.exists) {
        await auth().signOut();
        throw new Error('Data pengguna tidak ditemukan di database.');
      }
      const userData = userDoc.data();

      const sessionData = {
        ...authUser.toJSON(),
        ...userData,
        displayName: userData?.displayName || authUser.displayName,
      };

      if (
        sessionData.createdAt &&
        typeof sessionData.createdAt.toDate === 'function'
      ) {
        sessionData.createdAt = sessionData.createdAt.toDate().toISOString();
      } else if (sessionData.createdAt instanceof Date) {
        sessionData.createdAt = sessionData.createdAt.toISOString();
      }
      login(sessionData);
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

  const [forgotVisible, setForgotVisible] = React.useState(false);
  const [forgotEmail, setForgotEmail] = React.useState('');
  const [alertState, setAlertState] = React.useState<{
    visible: boolean;
    title: string;
    message: string;
  }>({ visible: false, title: '', message: '' });

  const handleSendReset = async (emailParam?: string) => {
    const emailToSend = ((emailParam ?? forgotEmail) || '').trim();
    if (!emailToSend) {
      setAlertState({
        visible: true,
        title: 'Error',
        message: 'Please enter a valid email address.',
      });
      return;
    }
    try {
      const authInstance = getAuth();
      await sendPasswordResetEmail(authInstance, emailToSend);
      setForgotVisible(false);
      setForgotEmail('');
      setAlertState({
        visible: true,
        title: 'Success',
        message: 'Password reset email sent. Check your inbox and spam folder.',
      });
    } catch (err: any) {
      console.error('[LoginScreen] Password reset error:', err);
      let errorMsg = err.message || 'Failed to send reset email.';
      if (err.code === 'auth/user-not-found') {
        errorMsg = 'No account found with this email address.';
      } else if (err.code === 'auth/invalid-email') {
        errorMsg = 'Invalid email address. Please check and try again.';
      }
      setAlertState({
        visible: true,
        title: 'Error',
        message: errorMsg,
      });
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
            <Image
              source={require('@assets/logo/logo_app.png')}
              style={{ width: 100, height: 100 }}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.title}>Ruang GenZ</Text>
          <Text style={styles.subtitle}>
            Welcome back to Ruang GenZ!
            {'\n'} Let's continue the fun!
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
                <TouchableOpacity onPress={() => setForgotVisible(true)}>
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

          <ResetPasswordModal
            visible={forgotVisible}
            initialEmail={forgotEmail}
            onSend={handleSendReset}
            onClose={() => setForgotVisible(false)}
          />

          <StyledAlert
            isVisible={alertState.visible}
            title={alertState.title}
            message={alertState.message}
            confirmText="OK"
            onClose={() =>
              setAlertState({ visible: false, title: '', message: '' })
            }
            onConfirm={() =>
              setAlertState({ visible: false, title: '', message: '' })
            }
          />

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
