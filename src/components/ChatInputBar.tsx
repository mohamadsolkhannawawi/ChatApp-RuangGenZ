import React from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '@constants/colors';

type Props = {
  message: string;
  setMessage: (text: string) => void;
  onSend: () => void;
  onPickImage: () => void;
  isSending: boolean;
  isKeyboardVisible: boolean;
};

const ChatInputBar: React.FC<Props> = ({
  message,
  setMessage,
  onSend,
  onPickImage,
  isSending,
  isKeyboardVisible,
}) => {
  return (
    <View
      style={[
        styles.container,
        {
          // Atur padding bawah secara dinamis
          paddingBottom: isKeyboardVisible // Saat keyboard muncul
            ? 16
            : Platform.OS === 'ios' // Saat keyboard hilang
            ? 34 // Padding lebih besar untuk iOS (mengakomodasi Home Indicator)
            : 20, // Padding standar untuk Android
        },
      ]}
    >
      {/* Tombol Kamera/Attach */}
      <TouchableOpacity
        onPress={onPickImage}
        style={styles.iconButton}
        disabled={isSending}
      >
        <Icon name="camera-outline" size={26} color={COLORS.textSecondary} />
      </TouchableOpacity>

      {/* Text Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Write message..."
          placeholderTextColor={COLORS.textSecondary}
          value={message}
          onChangeText={setMessage}
          multiline
        />
      </View>

      {/* Tombol Kirim */}
      <TouchableOpacity
        onPress={onSend}
        style={styles.sendButton}
        disabled={isSending}
      >
        <Icon name="send" size={24} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12, // Padding kiri dan kanan
    paddingTop: 12, // Padding atas
    backgroundColor: COLORS.backgroundLight,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundPrimary,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    minHeight: 50,
    maxHeight: 120,
    marginHorizontal: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  iconButton: {
    padding: 8,
    paddingBottom: 12,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
    elevation: 3,
  },
});

export default ChatInputBar;
