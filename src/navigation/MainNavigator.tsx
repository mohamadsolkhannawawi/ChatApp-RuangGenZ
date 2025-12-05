import React, { useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import { MainStackParamList } from '@types/navigation';
import auth from '@react-native-firebase/auth';
import Icon from 'react-native-vector-icons/Ionicons';

import ChatScreen from '@screens/ChatScreen';
import ProfileScreen from '@screens/ProfileScreen';
import ChatHeader from '@components/ChatHeader';
import { COLORS } from '@constants/colors';
import StyledAlert from '@components/StyledAlert';

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainNavigator = () => {
  const [isAlertVisible, setIsAlertVisible] = useState(false);

  const handleLogoutPress = () => {
    setIsAlertVisible(true);
  };

  const onConfirmLogout = () => {
    setIsAlertVisible(false);
    auth().signOut();
  };

  return (
    <>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: COLORS.backgroundLight },
        }}
      >
        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          options={({ navigation }) => ({
            headerTitle: () => <ChatHeader />,
            headerTitleAlign: 'left',
            headerRight: () => (
              <Menu>
                <MenuTrigger
                  customStyles={{ triggerWrapper: styles.menuTrigger }}
                >
                  <Icon
                    name="ellipsis-vertical"
                    size={24}
                    color={COLORS.textPrimary}
                  />
                </MenuTrigger>
                <MenuOptions
                  customStyles={{ optionsContainer: styles.menuOptions }}
                >
                  <MenuOption onSelect={() => navigation.navigate('Profile')}>
                    <View style={styles.menuOption}>
                      <Icon
                        name="person-outline"
                        size={22}
                        color={COLORS.textPrimary}
                      />
                      <Text style={styles.menuOptionText}>Ubah Profile</Text>
                    </View>
                  </MenuOption>

                  <View style={styles.divider} />

                  <MenuOption onSelect={handleLogoutPress}>
                    <View style={styles.menuOption}>
                      <Icon
                        name="log-out-outline"
                        size={22}
                        color={COLORS.danger}
                      />
                      <Text
                        style={[
                          styles.menuOptionText,
                          { color: COLORS.danger },
                        ]}
                      >
                        Logout
                      </Text>
                    </View>
                  </MenuOption>
                </MenuOptions>
              </Menu>
            ),
          })}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ title: 'Profile' }}
        />
      </Stack.Navigator>

      <StyledAlert
        isVisible={isAlertVisible}
        title="Logout"
        message="Apakah Anda yakin ingin keluar dari Ruang GenZ?"
        confirmText="Logout"
        onClose={() => setIsAlertVisible(false)}
        onConfirm={onConfirmLogout}
      />
    </>
  );
};

const styles = StyleSheet.create({
  menuTrigger: {
    padding: 8,
  },
  menuOptions: {
    borderRadius: 12,
    padding: 8,
    marginTop: 40,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  menuOptionText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    marginLeft: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 4,
  },
});

export default MainNavigator;
