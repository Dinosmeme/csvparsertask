"use client";

import { useCallback, useMemo, useState } from "react";

type UsePaginationConfig = {
  totalItems: number;
  pageSize?: number;
};

export function usePagination({
  totalItems,
  pageSize = 100,
}: UsePaginationConfig) {
  const [page, setPage] = useState(0);

  const pageCount = useMemo(
    () => Math.max(1, Math.ceil(totalItems / pageSize)),
    [totalItems, pageSize]
  );

  const currentPage = useMemo(
    () => Math.min(page, pageCount - 1),
    [page, pageCount]
  );

  const rangeStart = currentPage * pageSize;
  const rangeEnd = Math.min(totalItems, rangeStart + pageSize);

  const goToPage = useCallback(
    (nextPage: number) => {
      setPage((prev) => {
        if (nextPage === prev) return prev;
        return Math.max(0, Math.min(nextPage, pageCount - 1));
      });
    },
    [pageCount]
  );

  const next = useCallback(() => {
    goToPage(currentPage + 1);
  }, [currentPage, goToPage]);

  const previous = useCallback(() => {
    goToPage(currentPage - 1);
  }, [currentPage, goToPage]);

  const syncByRowIndex = useCallback(
    (rowIndex: number) => {
      const indexPage = Math.floor(rowIndex / pageSize);
      if (!Number.isNaN(indexPage)) {
        goToPage(indexPage);
      }
    },
    [pageSize, goToPage]
  );

  return {
    page: currentPage,
    pageSize,
    pageCount,
    totalItems,
    range: {
      start: rangeStart,
      end: rangeEnd,
    },
    goToPage,
    next,
    previous,
    syncByRowIndex,
  };
}
