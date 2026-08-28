import { combineReducers, createSlice } from '@reduxjs/toolkit';

const infrastructureSlice = createSlice({
  name: 'infrastructure',
  initialState: {},
  reducers: {},
});

const rootReducer = combineReducers({
  infrastructure: infrastructureSlice.reducer,
});

export default rootReducer;
