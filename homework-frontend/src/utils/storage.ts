import type { AuthState } from '../features/auth/authSlice';

const KEY = 'global-chat-auth-v1';

export function loadAuth(): AuthState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return {
        isAuthenticated: false,
        user: null,
        status: 'idle',
        error: null,
      };
    }

    const parsed = JSON.parse(raw) as Pick<
      AuthState,
      'isAuthenticated' | 'user'
    >;

    if (!parsed?.user?.token || !parsed?.user?.username) {
      return {
        isAuthenticated: false,
        user: null,
        status: 'idle',
        error: null,
      };
    }

    return {
      isAuthenticated: true,
      user: parsed.user,
      status: 'idle',
      error: null,
    };
  } catch {
    return { isAuthenticated: false, user: null, status: 'idle', error: null };
  }
}

export function saveAuth(state: AuthState) {
  try {
    if (!state.isAuthenticated || !state.user) {
      localStorage.removeItem(KEY);
      return;
    }

    localStorage.setItem(
      KEY,
      JSON.stringify({
        isAuthenticated: true,
        user: state.user,
      }),
    );
  } catch {
    // ignore
  }
}
