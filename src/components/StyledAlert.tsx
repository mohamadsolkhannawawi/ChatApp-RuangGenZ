import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '@constants/colors';
import StyledButton from './StyledButton';

type Props = {
  isVisible: boolean;
  title: string;
  message: string;
  confirmText: string;
  onClose: () => void;
  onConfirm: () => void;
};

const StyledAlert: React.FC<Props> = ({
  isVisible,
  title,
  message,
  confirmText,
  onClose,
  onConfirm,
}) => {
  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.alertBox}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          {/* --- PERUBAHAN TATA LETAK TOMBOL --- */}
          <View style={styles.buttonContainer}>
            {/* Tombol Batal (Kiri) */}
            <TouchableOpacity
              onPress={onClose}
              style={[styles.buttonBase, styles.cancelButton]}
            >
              <Text style={[styles.buttonTextBase, styles.cancelText]}>
                Batal
              </Text>
            </TouchableOpacity>

            {/* Tombol Logout (Kanan) */}
            <StyledButton
              title={confirmText}
              onPress={onConfirm}
              style={[styles.buttonBase, styles.confirmButton]}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  alertBox: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center', 
  },
  message: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  // --- STYLE UNTUK TATA LETAK SEJAJAR ---
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  buttonBase: {
    flex: 1,
    marginVertical: 0,
  },
  cancelButton: {
    backgroundColor: COLORS.backgroundPrimary, // Warna abu-abu
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelText: {
    color: COLORS.textSecondary,
  },
  confirmButton: {
    marginLeft: 8,
  },
  buttonTextBase: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default StyledAlert;
