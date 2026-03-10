import type React from 'react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import styles from './VirtualScroll.module.css';

type Props<T> = {
  items: T[];
  height: number;
  itemHeight: number;
  overscan?: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  getItemKey?: (item: T, index: number) => string | number;
  scrollRef?: RefObject<HTMLDivElement>;
};

function findStartIndex(offsets: number[], scrollTop: number): number {
  let left = 0;
  let right = offsets.length - 2;
  let answer = 0;

  while (left <= right) {
    const middle = Math.floor((left + right) / 2);

    if (offsets[middle] <= scrollTop) {
      answer = middle;
      left = middle + 1;
    } else {
      right = middle - 1;
    }
  }

  return answer;
}

export function VirtualScroll<T>(props: Props<T>) {
  const {
    items,
    height,
    itemHeight,
    renderItem,
    getItemKey,
    overscan = 6,
    scrollRef,
  } = props;

  const [scrollTop, setScrollTop] = useState(0);
  const [layoutVersion, setLayoutVersion] = useState(0);

  const itemHeightsRef = useRef<Record<number, number>>({});
  const resizeObserversRef = useRef<Record<number, ResizeObserver>>({});

  useEffect(() => {
    return () => {
      Object.values(resizeObserversRef.current).forEach((observer) => {
        observer.disconnect();
      });
    };
  }, []);

  const updateItemHeight = useCallback((index: number, nextHeight: number) => {
    const currentHeight = itemHeightsRef.current[index];

    if (currentHeight !== nextHeight && nextHeight > 0) {
      itemHeightsRef.current[index] = nextHeight;
      setLayoutVersion((value) => value + 1);
    }
  }, []);

  const setMeasuredRef = useCallback(
    (index: number) => (node: HTMLDivElement | null) => {
      const prevObserver = resizeObserversRef.current[index];

      if (prevObserver) {
        prevObserver.disconnect();
        delete resizeObserversRef.current[index];
      }

      if (!node) {
        return;
      }

      updateItemHeight(index, node.offsetHeight);

      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];

        if (!entry) {
          return;
        }

        updateItemHeight(index, Math.ceil(entry.contentRect.height));
      });

      observer.observe(node);
      resizeObserversRef.current[index] = observer;
    },
    [updateItemHeight],
  );

  const { offsets, totalHeight } = useMemo(() => {
    const nextOffsets = new Array(items.length + 1).fill(0);

    for (let index = 0; index < items.length; index += 1) {
      const currentHeight = itemHeightsRef.current[index] ?? itemHeight;
      nextOffsets[index + 1] = nextOffsets[index] + currentHeight;
    }

    return {
      offsets: nextOffsets,
      totalHeight: nextOffsets[items.length] ?? 0,
    };
  }, [items.length, itemHeight, layoutVersion]);

  const { startIndex, endIndex, offsetY } = useMemo(() => {
    if (items.length === 0) {
      return {
        startIndex: 0,
        endIndex: -1,
        offsetY: 0,
      };
    }

    const viewportBottom = scrollTop + height;
    const visibleStart = findStartIndex(offsets, scrollTop);

    let visibleEnd = visibleStart;
    while (visibleEnd < items.length && offsets[visibleEnd] < viewportBottom) {
      visibleEnd += 1;
    }

    const from = Math.max(0, visibleStart - overscan);
    const to = Math.min(items.length - 1, visibleEnd - 1 + overscan);

    return {
      startIndex: from,
      endIndex: to,
      offsetY: offsets[from] ?? 0,
    };
  }, [height, items.length, offsets, overscan, scrollTop]);

  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  };

  const slice =
    endIndex >= startIndex ? items.slice(startIndex, endIndex + 1) : [];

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
          {slice.map((item, localIndex) => {
            const index = startIndex + localIndex;
            const key = getItemKey ? getItemKey(item, index) : index;

            return (
              <div
                key={key}
                ref={setMeasuredRef(index)}
                className={styles.item}
              >
                {renderItem(item, index)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
