import React, { useEffect } from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '@constants/colors';

type Props = {
  visible: boolean;
  message?: string;
  onAutoHide?: () => void;
  duration?: number;
};

const SuccessModal: React.FC<Props> = ({
  visible,
  message = 'Saved successfully',
  onAutoHide,
  duration = 1400,
}) => {
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (visible && onAutoHide) {
      t = setTimeout(() => onAutoHide(), duration);
    }
    return () => {
      if (t) clearTimeout(t);
    };
  }, [visible, onAutoHide, duration]);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Icon
            name="checkmark-circle-outline"
            size={44}
            color={COLORS.primary}
            style={styles.icon}
          />
          <Text style={styles.msg}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6,12,34,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: 260,
    backgroundColor: COLORS.white || '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 6,
  },
  icon: {
    marginBottom: 8,
  },
  msg: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default SuccessModal;
