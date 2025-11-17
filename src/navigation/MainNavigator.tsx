import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from '@types/navigation';
import ChatScreen from '@screens/ChatScreen';

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainNavigator = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ title: 'Chat Room' }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
