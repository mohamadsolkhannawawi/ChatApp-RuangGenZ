import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '@context/AuthContext';
import { COLORS } from '@constants/colors';

const ChatHeader: React.FC = () => {
  const { user } = useAuth();

  // Ambil fullName dari objek user, berikan fallback jika tidak ada
  // Tipe 'any' digunakan karena user bisa dari MMKV (object) atau Firebase (User)
  const fullName =
    (user as any)?.fullName || (user as any)?.displayName || 'GenZ';

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>Z</Text>
      </View>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Ruang GenZ</Text>
        <Text style={styles.subtitle}>Hi, {fullName} !</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoContainer: {
    width: 48,
    height: 48,
    borderRadius: 24, // Setengah dari width/height
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  logoText: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: 'bold',
    fontFamily: 'serif',
  },
  titleContainer: {
    marginLeft: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    fontFamily: 'serif', // Samakan font dengan logo
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
});

export default ChatHeader;
