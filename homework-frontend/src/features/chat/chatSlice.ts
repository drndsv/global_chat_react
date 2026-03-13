import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { api, ApiError } from '../../utils/api';
import { logout } from '../auth/authSlice';

export type ChatMessage = {
  username: string;
  body: string;
};

type ChatState = {
  items: ChatMessage[];
  status: 'idle' | 'loading' | 'sending' | 'failed';
  error: string | null;
};

const initialState: ChatState = {
  items: [],
  status: 'idle',
  error: null,
};

type GetChatsResponse = ChatMessage[];
type SendChatResponse = { message: string };

function toErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Unknown error';
}

function isAuthError(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 401 || err.status === 403);
}

export const fetchMessages = createAsyncThunk<
  ChatMessage[],
  void,
  { state: RootState; rejectValue: string }
>('chat/fetchMessages', async (_, thunkApi) => {
  try {
    const token = thunkApi.getState().auth.user?.token;
    if (!token) {
      return [];
    }

    const data = await api<GetChatsResponse>('/chats', { token });
    return data ?? [];
  } catch (e) {
    if (isAuthError(e)) {
      thunkApi.dispatch(logout());
    }
    return thunkApi.rejectWithValue(toErrorMessage(e));
  }
});

export const sendMessage = createAsyncThunk<
  void,
  { body: string },
  { state: RootState; rejectValue: string }
>('chat/sendMessage', async ({ body }, thunkApi) => {
  try {
    const token = thunkApi.getState().auth.user?.token;
    if (!token) {
      throw new Error('Not authorized');
    }

    await api<SendChatResponse>('/chats', {
      method: 'POST',
      token,
      body: { body },
    });

    await thunkApi.dispatch(fetchMessages()).unwrap();
  } catch (e) {
    if (isAuthError(e)) {
      thunkApi.dispatch(logout());
    }
    return thunkApi.rejectWithValue(toErrorMessage(e));
  }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearChatError(state) {
      state.error = null;
    },
    resetChat(state) {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.status = 'idle';
        state.items = action.payload ?? [];
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to fetch messages';
      })
      .addCase(sendMessage.pending, (state) => {
        state.status = 'sending';
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state) => {
        state.status = 'idle';
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to send message';
      });
  },
});

export const { clearChatError, resetChat } = chatSlice.actions;
export const selectChat = (state: RootState) => state.chat;

export default chatSlice.reducer;
