import { useAppDispatch, useAppSelector } from './app/hooks';
import { logout, selectAuth } from './features/auth/authSlice';
import { AuthPage } from './features/auth/AuthPage';
import { ChatPage } from './features/chat/ChatPage';

export default function App() {
  const auth = useAppSelector(selectAuth);
  const dispatch = useAppDispatch();

  if (!auth.isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: 16 }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <h2 style={{ margin: 0 }}>Global Chat</h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ opacity: 0.8 }}>@{auth.user?.username}</span>
          <button onClick={() => dispatch(logout())}>Logout</button>
        </div>
      </header>

      <div style={{ marginTop: 16 }}>
        <ChatPage />
      </div>
    </div>
  );
}
