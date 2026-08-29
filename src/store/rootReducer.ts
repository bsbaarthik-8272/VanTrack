import { combineReducers, createSlice } from '@reduxjs/toolkit';

/**
 * Infrastructure-only Redux state.
 *
 * FE-010 Task 7:
 *
 * Generic API/request errors must NOT be stored in a global Redux
 * error state. Server/request state belongs to TanStack Query, while
 * persistent application state belongs to Redux.
 *
 * Future feature slices may own error state only when the error is
 * genuinely part of that feature's application state.
 *
 * Examples:
 *
 * - Authentication/session failure → auth feature state
 * - Form validation state → feature/form state
 * - Transaction API failure → TanStack Query
 * - Dashboard query failure → TanStack Query
 * - Generic network failure → TanStack Query / feature UI
 *
 * Authentication behavior itself is intentionally out of scope for
 * FE-010 Task 7.
 */
const infrastructureSlice = createSlice({
  name: 'infrastructure',
  initialState: {},
  reducers: {},
});

const rootReducer = combineReducers({
  infrastructure: infrastructureSlice.reducer,
});

export default rootReducer;
