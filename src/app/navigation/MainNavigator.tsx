import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { MAIN_ROUTES } from '../../shared/constants/routes';
import { MainStackParamList } from '../../shared/types/navigation';

const PlaceholderScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Main Application</Text>
    </View>
  );
};

const MainStack = createNativeStackNavigator<MainStackParamList>();

const MainNavigator = () => {
  return (
    <MainStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'default',
        presentation: 'card',
      }}
    >
      <MainStack.Screen name={MAIN_ROUTES.MAIN_TABS} component={PlaceholderScreen} />
    </MainStack.Navigator>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
  },
});

export default MainNavigator;
