import { useMemo, useState } from 'react';
import styles from './VirtualScroll.module.css';

type Props<T> = {
  items: T[];
  height: number;
  itemHeight: number;
  overscan?: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  scrollRef?: React.RefObject<HTMLDivElement>;
};

export function VirtualScroll<T>(props: Props<T>) {
  const {
    items,
    height,
    itemHeight,
    renderItem,
    overscan = 6,
    scrollRef,
  } = props;

  const [scrollTop, setScrollTop] = useState(0);

  const totalHeight = items.length * itemHeight;

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const next = e.currentTarget.scrollTop;

    if (Math.floor(next / itemHeight) !== Math.floor(scrollTop / itemHeight)) {
      setScrollTop(next);
    }
  };

  const { startIndex, endIndex, offsetY } = useMemo(() => {
    const start = Math.floor(scrollTop / itemHeight);
    const visibleCount = Math.ceil(height / itemHeight);

    const from = Math.max(0, start - overscan);
    const to = Math.min(items.length - 1, start + visibleCount + overscan);

    return {
      startIndex: from,
      endIndex: to,
      offsetY: from * itemHeight,
    };
  }, [scrollTop, itemHeight, height, items.length, overscan]);

  const slice = items.slice(startIndex, endIndex + 1);

  return (
    <div
      ref={scrollRef}
      className={styles.viewport}
      style={{ height }}
      onScroll={onScroll}
    >
      <div className={styles.spacer} style={{ height: totalHeight }}>
        <div
          className={styles.content}
          style={{ transform: `translateY(${offsetY}px)` }}
        >
          {slice.map((item, i) => renderItem(item, startIndex + i))}
        </div>
      </div>
    </div>
  );
}
