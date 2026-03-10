import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectAuth } from '../auth/authSlice';
import { fetchMessages, selectChat, sendMessage } from './chatSlice';
import { VirtualScroll } from '../../components/VirtualScroll';
import { HEIGHT, ITEM_HEIGHT, MAX_MESSAGE_LENGTH } from './chatPageConstants';
import styles from './ChatPage.module.css';
import { useChatPolling } from './useChatPolling';

export function ChatPage() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const chat = useAppSelector(selectChat);

  const [text, setText] = useState('');

  const scrollRef = useRef<HTMLDivElement | null>(null);

  function scrollToBottom() {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    el.scrollTop = el.scrollHeight;
  }

  useEffect(() => {
    dispatch(fetchMessages());
  }, [dispatch]);

  useEffect(() => {
    requestAnimationFrame(() => scrollToBottom());
  }, [chat.items.length]);

  useChatPolling(1500);

  const renderItem = useCallback(
    (item: { username: string; body: string }, index: number) => {
      const isMine = item.username === auth.user?.username;

      return (
        <div
          key={`${item.username}-${index}`}
          className={`${styles.messageRow} ${
            isMine ? styles.messageRowMine : styles.messageRowOther
          }`}
        >
          {!isMine && (
            <span className={`${styles.username} ${styles.usernameLeft}`}>
              {item.username}
            </span>
          )}

          <div
            className={`${styles.messageBubble} ${
              isMine ? styles.messageBubbleMine : styles.messageBubbleOther
            }`}
            title={item.body}
          >
            {item.body}
          </div>

          {isMine && (
            <span className={`${styles.username} ${styles.usernameRight}`}>
              {item.username}
            </span>
          )}
        </div>
      );
    },
    [auth.user?.username],
  );

  async function onSend(e: React.FormEvent) {
    e.preventDefault();

    const body = text.trim();
    if (!body) {
      return;
    }

    setText('');

    const ok = await dispatch(sendMessage({ body }))
      .unwrap()
      .then(() => true)
      .catch(() => false);

    if (ok) {
      requestAnimationFrame(() => scrollToBottom());
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.chatContainer} style={{ height: HEIGHT }}>
        <VirtualScroll
          items={chat.items}
          height={HEIGHT}
          itemHeight={ITEM_HEIGHT}
          overscan={8}
          renderItem={renderItem}
          getItemKey={(item, index) => `${item.username}-${item.body}-${index}`}
          scrollRef={scrollRef}
        />
      </div>

      {chat.error && <div className={styles.error}>{chat.error}</div>}

      <form onSubmit={onSend} className={styles.form}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write message..."
          maxLength={MAX_MESSAGE_LENGTH}
          className={styles.input}
          disabled={chat.status === 'sending'}
        />
        <div className={styles.counter}>
          {text.length}/{MAX_MESSAGE_LENGTH}
        </div>
        <button type="submit" disabled={chat.status === 'sending'}>
          {chat.status === 'sending' ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
}
