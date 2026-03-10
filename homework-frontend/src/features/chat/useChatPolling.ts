import { useEffect } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { fetchMessages } from './chatSlice';

export function useChatPolling(interval = 2000) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) {
        dispatch(fetchMessages());
      }
    }, interval);

    return () => {
      window.clearInterval(id);
    };
  }, [dispatch, interval]);
}
