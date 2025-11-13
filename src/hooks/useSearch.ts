"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/lib/types";

type UseSearchOptions = {
  debounceMs?: number;
};

export function useSearch(
  sourceRows: RowData[],
  { debounceMs = 250 }: UseSearchOptions = {}
) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query, debounceMs]);

  const isSearching = query !== debouncedQuery;

  const filteredRows = useMemo(() => {
    const normalizedQuery = debouncedQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return sourceRows;
    }

    return sourceRows.filter((row) =>
      Object.values(row).some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(normalizedQuery)
      )
    );
  }, [sourceRows, debouncedQuery]);

  return {
    query,
    debouncedQuery,
    filteredRows,
    isSearching,
    setQuery,
    clearQuery: () => setQuery(""),
  };
}
