import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Formik } from 'formik';
import firestore from '@react-native-firebase/firestore';
import {
  launchImageLibrary,
  ImageLibraryOptions,
} from 'react-native-image-picker';
import { useAuth } from '@context/AuthContext';
import CustomInput from '@components/CustomInput';
import StyledButton from '@components/StyledButton';
import Avatar from '@components/Avatar';
import SuccessModal from '@components/SuccessModal';
import { COLORS } from '@constants/colors';

const ProfileScreen: React.FC = () => {
  const { user, login } = useAuth();
  const [initialValues, setInitialValues] = useState({
    fullName: '',
    username: '',
  });
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setInitialValues({
      fullName: (user as any).fullName || (user as any).displayName || '',
      username: (user as any).username || '',
    });
    setPhotoBase64((user as any).photoBase64 || null);
  }, [user]);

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
    if (base64) setPhotoBase64(base64);
  };

  const handleSave = async (
    values: any,
    { setSubmitting }: { setSubmitting: (b: boolean) => void },
  ) => {
    if (!user) return;
    setSubmitting(true);
    try {
      const uid = (user as any).uid;
      const usernameLower = values.username.toLowerCase();

      // check uniqueness excluding current user
      const q = await firestore()
        .collection('users')
        .where('username', '==', usernameLower)
        .get();
      if (!q.empty) {
        const takenByOther = q.docs.some(d => d.id !== uid);
        if (takenByOther) {
          Alert.alert(
            'Username taken',
            'Username sudah digunakan. Silakan pilih yang lain.',
          );
          setSubmitting(false);
          return;
        }
      }

      const updateData: any = {
        fullName: values.fullName,
        username: usernameLower,
        photoBase64: photoBase64,
      };

      await firestore()
        .collection('users')
        .doc(uid)
        .set(updateData, { merge: true });

      // update local session
      const updatedSession = { ...(user as any), ...updateData };
      login(updatedSession);
      setShowSaved(true);
    } catch (e: any) {
      console.error('[Profile] Save failed', e);
      Alert.alert('Error', e.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  const [showSaved, setShowSaved] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', marginBottom: 20 }}>
            <Avatar
              size={96}
              fullName={initialValues.fullName}
              username={initialValues.username}
              photoBase64={photoBase64}
            />
            <View style={{ flexDirection: 'row', marginTop: 12, gap: 12 }}>
              <TouchableOpacity onPress={handlePickPhoto}>
                <Text style={{ color: COLORS.primary, fontWeight: '600' }}>
                  {photoBase64 ? 'Change Photo' : 'Add Photo'}
                </Text>
              </TouchableOpacity>
              {photoBase64 && (
                <TouchableOpacity onPress={() => setPhotoBase64(null)}>
                  <Text style={{ color: '#E53935', fontWeight: '600' }}>
                    Delete Photo
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <Formik
            initialValues={initialValues}
            enableReinitialize
            onSubmit={handleSave}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              isSubmitting,
            }) => (
              <View style={{ width: '100%' }}>
                <CustomInput
                  placeholder="Full Name"
                  iconName="person-outline"
                  onChangeText={handleChange('fullName')}
                  onBlur={handleBlur('fullName')}
                  value={values.fullName}
                  autoCapitalize="words"
                />
                <CustomInput
                  placeholder="Username"
                  iconName="at-outline"
                  onChangeText={handleChange('username')}
                  onBlur={handleBlur('username')}
                  value={values.username}
                  autoCapitalize="none"
                />

                <StyledButton
                  title={isSubmitting ? 'Saving...' : 'Save'}
                  onPress={handleSubmit as any}
                  loading={isSubmitting}
                />
              </View>
            )}
          </Formik>
          <SuccessModal
            visible={showSaved}
            message="Profile updated"
            onAutoHide={() => setShowSaved(false)}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.backgroundLight },
  container: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
});

export default ProfileScreen;
