import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Avatar from './Avatar';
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
  onPressImage?: (base64: string) => void;
};

const ChatMessage: React.FC<Props> = React.memo(
  ({ item, currentUserId, onPressImage }) => {
    const isMyMessage = item.user.uid === currentUserId;
    const timeString = formatTime(item.createdAt);
    const [aspectRatio, setAspectRatio] = useState<number | null>(null);

    useEffect(() => {
      let mounted = true;
      if (item.imageBase64) {
        const uri = `data:image/jpeg;base64,${item.imageBase64}`;
        Image.getSize(
          uri,
          (width, height) => {
            if (mounted && width && height) setAspectRatio(width / height);
          },
          () => {
            // ignore
          },
        );
      }
      return () => {
        mounted = false;
      };
    }, [item.imageBase64]);

    return (
      <View
        style={[
          styles.row,
          isMyMessage
            ? { justifyContent: 'flex-end' }
            : { justifyContent: 'flex-start' },
        ]}
      >
        {!isMyMessage && (
          <View style={styles.avatarWrapper}>
            <Avatar
              size={36}
              fullName={item.user.displayName}
              username={item.user.username}
              photoBase64={(item.user as any).photoBase64}
            />
          </View>
        )}

        <View
          style={[styles.msgBox, isMyMessage ? styles.myMsg : styles.otherMsg]}
        >
          {!isMyMessage && (
            <View style={styles.senderContainer}>
              <Text style={styles.senderName}>{item.user.displayName}</Text>
              <Text style={styles.senderUsername}>@{item.user.username}</Text>
            </View>
          )}

          {item.imageBase64 && (
            <TouchableOpacity
              onPress={() => onPressImage && onPressImage(item.imageBase64)}
              activeOpacity={0.9}
            >
              <Image
                source={{ uri: `data:image/jpeg;base64,${item.imageBase64}` }}
                style={[
                  styles.image,
                  aspectRatio ? { aspectRatio } : { width: 200, height: 200 },
                ]}
                resizeMode="cover"
              />
            </TouchableOpacity>
          )}

          {item.text && (
            <Text style={isMyMessage ? styles.textMyMsg : styles.textOtherMsg}>
              {item.text}
            </Text>
          )}

          <View style={styles.statusContainer}>
            <Text
              style={
                isMyMessage ? styles.timeTextMyMsg : styles.timeTextOtherMsg
              }
            >
              {timeString}
            </Text>
            {isMyMessage && (
              <View style={styles.statusIcons}>
                {item.status === 'pending' && (
                  <Icon name="time-outline" size={14} color={COLORS.white} />
                )}
                {item.status === 'sent' && (
                  <Icon
                    name="checkmark-outline"
                    size={16}
                    color={COLORS.white}
                  />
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
      </View>
    );
  },
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 4,
  },
  avatarWrapper: {
    width: 40,
    marginRight: 8,
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
  },
  msgBox: {
    paddingVertical: 10,
    paddingHorizontal: 12,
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
    width: 250,
    height: undefined,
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
  statusIcons: {},
});

export default ChatMessage;
