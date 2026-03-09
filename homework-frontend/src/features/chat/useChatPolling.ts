import { useEffect } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { fetchMessages } from './chatSlice';

export function useChatPolling(interval = 1500) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const id = window.setInterval(() => {
      dispatch(fetchMessages());
    }, interval);

    return () => {
      window.clearInterval(id);
    };
  }, [dispatch, interval]);
}
