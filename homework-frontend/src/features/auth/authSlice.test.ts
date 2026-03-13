import { describe, it, expect, beforeEach, vi } from 'vitest';
import authReducer, { login, register, type AuthState } from './authSlice';

function mockFetchOnce(json: unknown, ok = true, status = 200) {
  (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
    ok,
    status,
    json: async () => json,
  });
}

describe('authSlice thunks', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('login: sends correct request and stores token', async () => {
    mockFetchOnce({ token: 't123' });

    const stateBefore: AuthState = {
      isAuthenticated: false,
      user: null,
      status: 'idle',
      error: null,
    };

    // вызываем thunk напрямую (без store) — проверяем payload
    const thunk = login({ username: 'alice', password: 'pass' });
    const dispatch = vi.fn();
    const getState = vi.fn(() => ({ auth: stateBefore }));
    const result = await thunk(dispatch, getState as any, undefined as any);

    // проверяем fetch вызов (url/метод/body)
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = (globalThis.fetch as ReturnType<typeof vi.fn>).mock
      .calls[0];
    expect(url).toContain('/login');
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.body).toBe(
      JSON.stringify({ username: 'alice', password: 'pass' }),
    );

    // проверяем результат thunk
    expect(result.type).toBe('auth/login/fulfilled');
    expect((result as any).payload).toEqual({
      username: 'alice',
      token: 't123',
    });

    // проверяем reducer
    const stateAfter = authReducer(stateBefore, result as any);
    expect(stateAfter.isAuthenticated).toBe(true);
    expect(stateAfter.user?.token).toBe('t123');
  });

  it('register: sends correct request and fulfills without token', async () => {
    mockFetchOnce({ message: 'Registered successfully' });

    const thunk = register({ username: 'bob', password: '123' });
    const dispatch = vi.fn();
    const getState = vi.fn(() => ({}));
    const result = await thunk(dispatch, getState as any, undefined as any);

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = (globalThis.fetch as ReturnType<typeof vi.fn>).mock
      .calls[0];
    expect(url).toContain('/register');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(
      JSON.stringify({ username: 'bob', password: '123' }),
    );

    expect(result.type).toBe('auth/register/fulfilled');
  });

  it('login: rejected on 401 and returns error message', async () => {
    mockFetchOnce({ message: 'Invalid credentials' }, false, 401);

    const thunk = login({ username: 'alice', password: 'wrong' });
    const dispatch = vi.fn();
    const getState = vi.fn(() => ({}));
    const result = await thunk(dispatch, getState as any, undefined as any);

    expect(result.type).toBe('auth/login/rejected');
    expect((result as any).payload).toBe('Invalid credentials');
  });
});
