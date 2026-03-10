import type { PayloadAction } from '@reduxjs/toolkit';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { api, ApiError } from '../../utils/api';

export type AuthUser = {
  username: string;
  token: string;
};

export type AuthState = {
  isAuthenticated: boolean;
  user: AuthUser | null;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
};

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  status: 'idle',
  error: null,
};

type LoginResponse = { token: string };
type RegisterResponse = { message: string };

function toErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Unknown error';
}

export const login = createAsyncThunk<
  AuthUser,
  { username: string; password: string },
  { rejectValue: string }
>('auth/login', async ({ username, password }, thunkApi) => {
  try {
    const data = await api<LoginResponse>('/login', {
      method: 'POST',
      body: { username, password },
    });
    return { username, token: data.token };
  } catch (e) {
    return thunkApi.rejectWithValue(toErrorMessage(e));
  }
});

export const register = createAsyncThunk<
  void,
  { username: string; password: string },
  { rejectValue: string }
>('auth/register', async ({ username, password }, thunkApi) => {
  try {
    await api<RegisterResponse>('/register', {
      method: 'POST',
      body: { username, password },
    });
  } catch (e) {
    return thunkApi.rejectWithValue(toErrorMessage(e));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    setUser(state, action: PayloadAction<AuthUser>) {
      state.isAuthenticated = true;
      state.user = action.payload;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'idle';
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Login failed';
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.status = 'idle';
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Register failed';
      });
  },
});

export const { logout, clearAuthError, setUser } = authSlice.actions;

export const selectAuth = (state: RootState) => state.auth;

export default authSlice.reducer;
