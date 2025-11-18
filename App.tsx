import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { AuthProvider, useAuth } from '@context/AuthContext';
import AuthNavigator from '@navigation/AuthNavigator';
import MainNavigator from '@navigation/MainNavigator';
import { MenuProvider } from 'react-native-popup-menu'; // <-- 1. Impor

const Root = () => {
  const { user, initializing } = useAuth();
  if (initializing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return user ? <MainNavigator /> : <AuthNavigator />;
};

const App = () => {
  return (
    // --- Bungkus SEMUANYA dengan MenuProvider ---
    <MenuProvider>
      <AuthProvider>
        <NavigationContainer>
          <Root />
        </NavigationContainer>
      </AuthProvider>
    </MenuProvider>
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
