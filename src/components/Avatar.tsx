import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '@constants/colors';

type Props = {
  size?: number;
  fullName?: string;
  username?: string;
  photoBase64?: string | null;
  onPress?: () => void;
  style?: any;
};

const palette = [
  '#F44336',
  '#E91E63',
  '#9C27B0',
  '#673AB7',
  '#3F51B5',
  '#2196F3',
  '#03A9F4',
  '#00BCD4',
  '#009688',
  '#4CAF50',
  '#8BC34A',
  '#FFC107',
  '#FF9800',
  '#FF5722',
];

const pickColor = (seed = '') => {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) {
    sum += seed.charCodeAt(i);
  }
  const idx = Math.abs(sum) % palette.length;
  return palette[idx];
};

const getInitials = (name = '') => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const Avatar: React.FC<Props> = ({
  size = 40,
  fullName = '',
  username = '',
  photoBase64 = null,
  onPress,
  style,
}) => {
  const initials = useMemo(
    () => getInitials(fullName || username || ''),
    [fullName, username],
  );
  const bgColor = useMemo(
    () => pickColor(username || fullName || ''),
    [username, fullName],
  );

  if (photoBase64) {
    return (
      <TouchableOpacity onPress={onPress} disabled={!onPress} style={style}>
        <Image
          source={{ uri: `data:image/jpeg;base64,${photoBase64}` }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
        />
      </TouchableOpacity>
    );
  }

  // If no initials and no photo, show person-circle icon
  if (!initials) {
    return (
      <TouchableOpacity onPress={onPress} disabled={!onPress} style={style}>
        <View
          style={[
            styles.placeholder,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: '#E8E8E8',
            },
          ]}
        >
          <Icon
            name="person-circle-outline"
            size={Math.round(size * 0.7)}
            color="#999"
          />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} disabled={!onPress} style={style}>
      <View
        style={[
          styles.placeholder,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bgColor,
          },
        ]}
      >
        <Text style={[styles.initials, { fontSize: Math.round(size / 2.6) }]}>
          {initials}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
});

export default Avatar;
