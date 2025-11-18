import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { ClientMessageType } from '@types/data';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '@constants/colors';

const formatTime = (date: Date): string => {
  if (!date) return '';
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

type Props = {
  item: ClientMessageType;
  currentUserId: string;
};

const ChatMessage: React.FC<Props> = React.memo(({ item, currentUserId }) => {
  const isMyMessage = item.user.uid === currentUserId;
  const timeString = formatTime(item.createdAt);

  return (
    <View
      style={[
        styles.msgBox,
        isMyMessage ? styles.myMsg : styles.otherMsg,
      ]}
    >
      {!isMyMessage && (
        <View style={styles.senderContainer}>
          <Text style={styles.senderName}>{item.user.displayName}</Text>
          <Text style={styles.senderUsername}>@{item.user.username}</Text>
        </View>
      )}

      {item.imageBase64 && (
        <Image
          source={{ uri: `data:image/jpeg;base64,${item.imageBase64}` }}
          style={styles.image}
        />
      )}

      {item.text && (
        <Text style={isMyMessage ? styles.textMyMsg : styles.textOtherMsg}>
          {item.text}
        </Text>
      )}

      <View style={styles.statusContainer}>
        <Text
          style={isMyMessage ? styles.timeTextMyMsg : styles.timeTextOtherMsg}
        >
          {timeString}
        </Text>
        {isMyMessage && (
          <View style={styles.statusIcons}>
            {item.status === 'pending' && (
              <Icon name="time-outline" size={14} color={COLORS.white} />
            )}
            {item.status === 'sent' && (
              <Icon name="checkmark-outline" size={16} color={COLORS.white} />
            )}
            {item.status === 'read' && (
              <Icon
                name="checkmark-done-outline"
                size={16}
                color={COLORS.white}
              />
            )}
          </View>
        )}
      </View>
    </View>
  );
});

// --- STYLE UNTUK BUBBLE ---
const styles = StyleSheet.create({
  msgBox: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginVertical: 4,
    borderRadius: 20,
    maxWidth: '80%',
  },
  myMsg: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  otherMsg: {
    backgroundColor: COLORS.backgroundPrimary,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  senderContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  senderName: {
    fontWeight: 'bold',
    fontSize: 13,
    color: COLORS.primary,
  },
  senderUsername: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
  textMyMsg: {
    fontSize: 16,
    color: COLORS.white,
  },
  textOtherMsg: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginTop: 4,
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  timeTextMyMsg: {
    fontSize: 12,
    color: COLORS.white,
    marginRight: 4,
    opacity: 0.8,
  },
  timeTextOtherMsg: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginRight: 4,
  },
  statusIcons: {
  },
});

export default ChatMessage;
