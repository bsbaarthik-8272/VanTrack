export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainStackParamList = {
  MainTabs: NavigatorScreenParams<BottomTabParamList> | undefined;

  AddTransaction: undefined;

  TransactionDetails: {
    transactionId: number;
  };

  EditTransaction: {
    transactionId: number;
  };
};

export type BottomTabParamList = {
  Dashboard: undefined;
  Transactions: undefined;
  Analytics: undefined;
  Reports: undefined;
  Profile: NavigatorScreenParams<ProfileStackParamList> | undefined;
};

export type ProfileStackParamList = {
  ProfileHome: undefined;
  Categories: undefined;
  GmailConnection: undefined;
};
import type { NavigatorScreenParams } from '@react-navigation/native';
