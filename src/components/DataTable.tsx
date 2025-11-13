"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import clsx from "clsx";
import { FixedSizeList, type ListOnItemsRenderedProps } from "react-window";
import type { RowData } from "@/lib/types";

type ItemData = {
  headers: string[];
  rows: RowData[];
};

type DataTableProps = {
  headers: string[];
  rows: RowData[];
  rowHeight?: number;
  overscanCount?: number;
  emptyMessage?: string;
  className?: string;
  onVisibleRangeChange?: (startIndex: number, stopIndex: number) => void;
  scrollToIndex?: number | null;
};

const DEFAULT_ROW_HEIGHT = 40;
const MIN_TABLE_HEIGHT = 280;
const MAX_TABLE_HEIGHT = 600;

function TableRow({
  index,
  style,
  data,
}: {
  index: number;
  style: CSSProperties;
  data: ItemData;
}) {
  const { headers, rows } = data;
  const row = rows[index];

  return (
    <div
      style={style}
      className={clsx(
        "flex border-b border-slate-100 bg-white text-sm odd:bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40 dark:odd:bg-slate-900/20"
      )}
    >
      {headers.map((header) => (
        <div
          key={header}
          className="flex-1 truncate px-4 py-2 font-medium text-slate-700 dark:text-slate-200"
          title={row?.[header] ?? ""}
        >
          {row?.[header] ?? ""}
        </div>
      ))}
    </div>
  );
}

export function DataTable({
  headers,
  rows,
  rowHeight = DEFAULT_ROW_HEIGHT,
  overscanCount = 12,
  emptyMessage = "Нет данных для отображения.",
  className,
  onVisibleRangeChange,
  scrollToIndex = null,
}: DataTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<FixedSizeList<ItemData>>(null);
  const [width, setWidth] = useState<number>(800);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) {
      return;
    }

    const updateWidth = () => {
      setWidth(element.clientWidth);
    };

    updateWidth();
    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (scrollToIndex === null || scrollToIndex === undefined) {
      return;
    }
    listRef.current?.scrollToItem(scrollToIndex, "start");
  }, [scrollToIndex]);

  const listHeight = useMemo(() => {
    const estimated = rows.length * rowHeight;
    if (estimated <= MIN_TABLE_HEIGHT)
      return Math.max(estimated, MIN_TABLE_HEIGHT);
    return Math.min(estimated, MAX_TABLE_HEIGHT);
  }, [rows.length, rowHeight]);

  const itemData = useMemo<ItemData>(
    () => ({
      headers,
      rows,
    }),
    [headers, rows]
  );

  const handleItemsRendered = useCallback(
    ({ visibleStartIndex, visibleStopIndex }: ListOnItemsRenderedProps) => {
      onVisibleRangeChange?.(visibleStartIndex, visibleStopIndex);
    },
    [onVisibleRangeChange]
  );

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo(0);
      listRef.current.scrollToItem(0, "start");
    }
  }, [rows]);

  if (rows.length === 0) {
    return (
      <div
        className={clsx(
          "flex h-[220px] items-center justify-center rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400",
          className
        )}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      className={clsx(
        "relative w-full rounded-xl border border-slate-200 bg-white/80 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/60",
        className
      )}
    >
      <div className="sticky top-0 z-10 flex border-b border-slate-200 bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
        {headers.map((header) => (
          <div key={header} className="flex-1 px-4 py-3">
            {header || <span className="text-slate-400">Без названия</span>}
          </div>
        ))}
      </div>
      <FixedSizeList
        ref={listRef}
        height={listHeight}
        width={width}
        itemCount={rows.length}
        itemSize={rowHeight}
        itemData={itemData}
        overscanCount={overscanCount}
        className="DataTable__virtual-list"
        onItemsRendered={handleItemsRendered}
      >
        {TableRow}
      </FixedSizeList>
    </section>
  );
}
