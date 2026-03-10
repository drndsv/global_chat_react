import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { clearAuthError, login, register, selectAuth } from './authSlice';
import styles from './AuthPage.module.css';

export function AuthPage() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    dispatch(clearAuthError());

    const u = username.trim();
    const p = password;

    if (!u || !p) {
      return;
    }

    if (mode === 'login') {
      await dispatch(login({ username: u, password: p }))
        .unwrap()
        .catch(() => {});
      return;
    }

    const ok = await dispatch(register({ username: u, password: p }))
      .unwrap()
      .then(() => true)
      .catch(() => false);

    if (ok) {
      await dispatch(login({ username: u, password: p }))
        .unwrap()
        .catch(() => {});
    }
  }

  return (
    <div className={styles.page}>
      <h2 className={styles.title}>
        {mode === 'login' ? 'Sign in' : 'Sign up'}
      </h2>

      <div className={styles.modeSwitcher}>
        <button
          onClick={() => setMode('login')}
          disabled={auth.status === 'loading'}
          className={`${styles.modeButton} ${
            mode === 'login'
              ? styles.modeButtonActive
              : styles.modeButtonInactive
          }`}
        >
          Sign in
        </button>

        <button
          onClick={() => setMode('register')}
          disabled={auth.status === 'loading'}
          className={`${styles.modeButton} ${
            mode === 'register'
              ? styles.modeButtonActive
              : styles.modeButtonInactive
          }`}
        >
          Sign up
        </button>
      </div>

      <form onSubmit={onSubmit} className={styles.form}>
        <label className={styles.field}>
          <span>Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            placeholder="example: user"
            maxLength={20}
          />
        </label>

        <label className={styles.field}>
          <span>Password</span>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            maxLength={25}
            autoComplete={
              mode === 'login' ? 'current-password' : 'new-password'
            }
            placeholder="••••••••"
          />
        </label>

        {auth.error && <div className={styles.error}>{auth.error}</div>}

        <button type="submit" disabled={auth.status === 'loading'}>
          {auth.status === 'loading'
            ? '...'
            : mode === 'login'
              ? 'Sign in'
              : 'Sign up'}
        </button>
      </form>
    </div>
  );
}
