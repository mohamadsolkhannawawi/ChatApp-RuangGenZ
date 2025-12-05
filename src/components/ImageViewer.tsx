import React, { useState } from 'react';
import {
  Modal,
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
  PermissionsAndroid,
  Linking,
} from 'react-native';
import RNFS from 'react-native-fs';
import CameraRoll from '@react-native-community/cameraroll';
import { COLORS } from '@constants/colors';
import StyledButton from './StyledButton';
import ConfirmModal from './ConfirmModal';
import SuccessModal from './SuccessModal';

type Props = {
  visible: boolean;
  base64: string | null;
  onClose: () => void;
};

const ImageViewer: React.FC<Props> = ({ visible, base64, onClose }) => {
  const [saving, setSaving] = useState(false);

  const requestAndroidPermission = async () => {
    try {
      // Request read+write to be safe on older Android versions
      const results = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      ]);
      const writeGranted =
        results[PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE] ===
        PermissionsAndroid.RESULTS.GRANTED;
      const readGranted =
        results[PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE] ===
        PermissionsAndroid.RESULTS.GRANTED;
      return writeGranted || readGranted;
    } catch (err) {
      return false;
    }
  };

  const [permissionDeniedVisible, setPermissionDeniedVisible] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = async () => {
    if (!base64) return;
    try {
      let permissionOk = true;
      if (Platform.OS === 'android') {
        permissionOk = await requestAndroidPermission();
      }
      // If permission not granted, attempt to save to app-specific external dir (no permission required)
      const filename = `chat_image_${Date.now()}.jpg`;
      if (!permissionOk && Platform.OS === 'android') {
        try {
          const appPath = `${RNFS.ExternalDirectoryPath}/${filename}`;
          await RNFS.writeFile(appPath, base64, 'base64');
          setSuccessVisible(true);
          setErrorMessage(`Saved to app folder: ${appPath}`);
          return;
        } catch (e) {
          // fallback to permission modal below
          console.warn('[ImageViewer] fallback save to app dir failed', e);
        }
        setPermissionDeniedVisible(true);
        return;
      }
      setSaving(true);
      const path = Platform.select({
        android: `${RNFS.PicturesDirectoryPath}/${filename}`,
        ios: `${RNFS.TemporaryDirectoryPath}${filename}`,
      }) as string;

      await RNFS.writeFile(path, base64, 'base64');

      // Try to save to gallery using CameraRoll (uses MediaStore on Android)
      try {
        const pathUri = Platform.OS === 'android' ? `file://${path}` : path;
        await CameraRoll.save(pathUri, { type: 'photo', album: 'RuangGenZ' });
        setSuccessVisible(true);
      } catch (crErr) {
        // If CameraRoll fails, fallback to scanning or just show success for saved file
        console.warn('[ImageViewer] CameraRoll save failed', crErr);
        if (Platform.OS === 'android' && (RNFS as any).scanFile) {
          try {
            await (RNFS as any).scanFile([{ path, mime: 'image/jpeg' }]);
            setSuccessVisible(true);
          } catch (e) {
            console.warn('[ImageViewer] scanFile also failed', e);
            setErrorMessage(
              'Saved to app folder but failed to register in gallery.',
            );
            setErrorVisible(true);
          }
        } else {
          setErrorMessage(
            'Saved to app folder but failed to register in gallery.',
          );
          setErrorVisible(true);
        }
      }
    } catch (e: any) {
      console.error('[ImageViewer] Save failed', e);
      setErrorMessage(e?.message || 'Gagal menyimpan gambar.');
      setErrorVisible(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.backdrop}>
        <View style={styles.container}>
          <TouchableOpacity style={styles.closeArea} onPress={onClose} />
          <View style={styles.imageWrap}>
            {base64 ? (
              <Image
                source={{ uri: `data:image/jpeg;base64,${base64}` }}
                style={styles.image}
                resizeMode="contain"
              />
            ) : null}
          </View>

          <View style={styles.actions}>
            <StyledButton
              title={saving ? 'Saving...' : 'Save'}
              onPress={handleSave}
            />
            <StyledButton
              title="Close"
              onPress={onClose}
              style={{ marginLeft: 8 }}
            />
          </View>
        </View>
      </View>
      <ConfirmModal
        visible={permissionDeniedVisible}
        title="Permission required"
        message="Storage permission is required to save images. Open app settings to grant permission."
        primaryLabel="Open Settings"
        secondaryLabel="Cancel"
        onPrimary={() => {
          setPermissionDeniedVisible(false);
          Linking.openSettings();
        }}
        onSecondary={() => setPermissionDeniedVisible(false)}
      />

      <SuccessModal
        visible={successVisible}
        message="Image saved to gallery"
        onAutoHide={() => setSuccessVisible(false)}
      />

      <ConfirmModal
        visible={errorVisible}
        title="Save failed"
        message={errorMessage || 'Gagal menyimpan gambar.'}
        primaryLabel="OK"
        secondaryLabel=""
        onPrimary={() => setErrorVisible(false)}
        onSecondary={() => setErrorVisible(false)}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeArea: {
    position: 'absolute',
    top: 40,
    right: 20,
    width: 44,
    height: 44,
    zIndex: 10,
  },
  imageWrap: {
    width: '100%',
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  actions: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  },
});

export default ImageViewer;
