import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { UserProfile } from '../../profile/types';

export type AuthStatus = 'INITIALIZING' | 'AUTHENTICATED' | 'UNAUTHENTICATED';

export interface AuthState {
  status: AuthStatus;
  user: UserProfile | null;
  accessToken: string | null;
}

const initialState: AuthState = {
  status: 'INITIALIZING',
  user: null,
  accessToken: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated: (
      state,
      action: PayloadAction<{
        user: UserProfile;
        accessToken: string;
      }>,
    ) => {
      state.status = 'AUTHENTICATED';
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },

    setUnauthenticated: (state) => {
      state.status = 'UNAUTHENTICATED';
      state.user = null;
      state.accessToken = null;
    },

    setInitializing: (state) => {
      state.status = 'INITIALIZING';
      state.user = null;
      state.accessToken = null;
    },

    updateAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },

    updateAuthenticatedUser: (state, action: PayloadAction<UserProfile>) => {
      state.user = action.payload;
    },
  },
});

export const {
  setAuthenticated,
  setUnauthenticated,
  setInitializing,
  updateAccessToken,
  updateAuthenticatedUser,
} = authSlice.actions;

export const authReducer = authSlice.reducer;
