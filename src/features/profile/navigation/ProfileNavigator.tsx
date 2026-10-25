import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import type { ProfileStackParamList } from '../../../shared/types/navigation';
import { CategoriesScreen } from '../../categories/screens';
import { GmailConnectionScreen } from '../../gmail/screens';
import { ProfileScreen } from '../screens';

const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

/** Keeps Profile selected in the existing bottom tabs while navigating to categories. */
export const ProfileNavigator = () => (
  <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
    <ProfileStack.Screen name="ProfileHome" component={ProfileScreen} />
    <ProfileStack.Screen name="Categories" component={CategoriesScreen} />
    <ProfileStack.Screen name="GmailConnection" component={GmailConnectionScreen} />
  </ProfileStack.Navigator>
);
