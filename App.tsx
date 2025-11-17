import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { AuthProvider, useAuth } from '@context/AuthContext';
import AuthNavigator from '@navigation/AuthNavigator';
import MainNavigator from '@navigation/MainNavigator';

// Komponen Root untuk menentukan navigator
const Root = () => {
  const { user, initializing } = useAuth();

  // Tampilkan loading spinner saat Firebase inisialisasi
  if (initializing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Jika user ada (sudah login), tampilkan MainNavigator
  // Jika tidak, tampilkan AuthNavigator
  return user ? <MainNavigator /> : <AuthNavigator />;
};

// Komponen App utama
const App = () => {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Root />
      </NavigationContainer>
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
