import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import chatReducer from '../features/chat/chatSlice';
import { loadAuth, saveAuth } from '../utils/storage';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
  },
  preloadedState: {
    auth: loadAuth(),
  },
});

store.subscribe(() => {
  const state = store.getState();
  saveAuth(state.auth);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
