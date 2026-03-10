import { describe, it, expect, beforeEach, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';

import chatReducer, {
  fetchMessages,
  sendMessage,
  type ChatMessage,
} from './chatSlice';
import authReducer, { type AuthState } from '../auth/authSlice';

type ChatState = {
  items: ChatMessage[];
  status: 'idle' | 'loading' | 'sending' | 'failed';
  error: string | null;
};

function mockFetchOnce(json: unknown, ok = true, status = 200) {
  (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
    ok,
    status,
    json: async () => json,
  });
}

function createTestStore(preloadedState?: {
  auth: AuthState;
  chat: ChatState;
}) {
  return configureStore({
    reducer: {
      auth: authReducer,
      chat: chatReducer,
    },
    preloadedState,
  });
}

describe('chatSlice thunks', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('fetchMessages: uses Bearer token and stores messages', async () => {
    mockFetchOnce([{ username: 'alice', body: 'hi' }]);

    const store = createTestStore({
      auth: {
        isAuthenticated: true,
        user: { username: 'me', token: 't1' },
        status: 'idle',
        error: null,
      },
      chat: {
        items: [],
        status: 'idle',
        error: null,
      },
    });

    await store.dispatch(fetchMessages());

    const [, init] = (globalThis.fetch as ReturnType<typeof vi.fn>).mock
      .calls[0];

    expect(init.headers.Authorization).toBe('Bearer t1');

    const state = store.getState().chat;

    expect(state.items.length).toBe(1);
    expect(state.items[0]).toEqual({
      username: 'alice',
      body: 'hi',
    });
  });

  it('sendMessage: posts body and then refetches messages', async () => {
    mockFetchOnce({ message: 'Message sent' });
    mockFetchOnce([{ username: 'me', body: 'hello' }]);

    const store = createTestStore({
      auth: {
        isAuthenticated: true,
        user: { username: 'me', token: 't1' },
        status: 'idle',
        error: null,
      },
      chat: {
        items: [],
        status: 'idle',
        error: null,
      },
    });

    await store.dispatch(sendMessage({ body: 'hello' }));

    expect(globalThis.fetch).toHaveBeenCalledTimes(2);

    const [url1, init1] = (globalThis.fetch as ReturnType<typeof vi.fn>).mock
      .calls[0];

    expect(url1).toContain('/chats');
    expect(init1.method).toBe('POST');
    expect(init1.headers.Authorization).toBe('Bearer t1');
    expect(init1.body).toBe(JSON.stringify({ body: 'hello' }));

    const [url2, init2] = (globalThis.fetch as ReturnType<typeof vi.fn>).mock
      .calls[1];

    expect(url2).toContain('/chats');
    expect(init2.method).toBe('GET');
  });

  it('fetchMessages: if 401 then logout dispatched', async () => {
    mockFetchOnce({ message: 'Unauthorized' }, false, 401);

    const store = createTestStore({
      auth: {
        isAuthenticated: true,
        user: { username: 'me', token: 't1' },
        status: 'idle',
        error: null,
      },
      chat: {
        items: [],
        status: 'idle',
        error: null,
      },
    });

    await store.dispatch(fetchMessages());

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBe(null);
  });
});
