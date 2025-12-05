import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useAuth } from '@context/AuthContext';
import { COLORS } from '@constants/colors';

const ChatHeader: React.FC = () => {
  const { user } = useAuth();

  const fullName =
    (user as any)?.fullName || (user as any)?.displayName || 'GenZ';

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
          source={require('@assets/logo/logo_app.png')}
          style={{ width: 40, height: 40 }}
          resizeMode="contain"
        />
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
    borderRadius: 24,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 0,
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
    fontFamily: 'serif',
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
});

export default ChatHeader;
