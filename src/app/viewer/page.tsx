"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SearchBar } from "@/components/SearchBar";
import { DataTable } from "@/components/DataTable";
import { CsvPreview } from "@/components/CsvPreview";
import { Loader } from "@/components/Loader";
import { useCsvContext } from "@/context/CsvContext";
import { useSearch } from "@/hooks/useSearch";
import { usePagination } from "@/hooks/usePagination";
import { formatBytes, formatNumber } from "@/lib/utils";

const PAGE_SIZE = 100;

export default function ViewerPage() {
  const router = useRouter();
  const { dataset, clearDataset } = useCsvContext();
  const [scrollToIndex, setScrollToIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!dataset) {
      router.replace("/");
    }
  }, [dataset, router]);

  useEffect(() => {
    if (scrollToIndex !== null) {
      const timeout = window.setTimeout(() => setScrollToIndex(null), 180);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [scrollToIndex]);

  const rows = dataset?.rows ?? [];
  const headers = dataset?.headers ?? [];

  const { query, filteredRows, setQuery, clearQuery, isSearching } = useSearch(
    rows,
    { debounceMs: 300 }
  );

  const pagination = usePagination({
    totalItems: filteredRows.length,
    pageSize: PAGE_SIZE,
  });

  const { goToPage } = pagination;

  const stats = useMemo(() => {
    if (!dataset) return [];
    return [
      { label: "Файл", value: dataset.fileName },
      { label: "Размер", value: formatBytes(dataset.fileSize) },
      { label: "Столбцы", value: formatNumber(dataset.headers.length) },
      { label: "Строки", value: formatNumber(dataset.rowCount) },
    ];
  }, [dataset]);
  const handleReset = () => {
    clearDataset();
    router.push("/");
  };

  const handleSearchChange = (value: string) => {
    goToPage(0);
    setScrollToIndex(0);
    setQuery(value);
  };

  const handleClearSearch = () => {
    goToPage(0);
    setScrollToIndex(0);
    clearQuery();
  };

  const goPrev = () => {
    if (pagination.page === 0) return;
    const targetIndex = Math.max(
      pagination.range.start - pagination.pageSize,
      0
    );
    setScrollToIndex(targetIndex);
    pagination.previous();
  };

  const goNext = () => {
    if (pagination.page + 1 >= pagination.pageCount) return;
    const targetIndex = Math.min(
      pagination.range.end,
      Math.max(filteredRows.length - 1, 0)
    );
    setScrollToIndex(targetIndex);
    pagination.next();
  };

  if (!dataset) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <Loader label="Подготавливаем данные…" />
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-6 pb-16 pt-12 md:px-10 lg:px-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Просмотр данных
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Поиск работает по всем ячейкам. Воспользуйтесь прокруткой для
            виртуализированной таблицы.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-sky-300 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-500 dark:hover:text-sky-400"
        >
          Загрузить другой файл
        </button>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <article
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
          >
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {item.label}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {item.value}
            </p>
          </article>
        ))}
      </section>

      <SearchBar
        value={query}
        onChange={handleSearchChange}
        onReset={handleClearSearch}
        totalCount={rows.length}
        filteredCount={filteredRows.length}
        isSearching={isSearching}
      />

      <CsvPreview />

      <section className="space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-400">
          <span>
            Отображаются строки {formatNumber(pagination.range.start + 1)}–
            {formatNumber(pagination.range.end)} из{" "}
            {formatNumber(filteredRows.length)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={pagination.page === 0}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition enabled:hover:border-sky-300 enabled:hover:text-sky-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:enabled:hover:border-sky-500 dark:enabled:hover:text-sky-400"
            >
              Назад
            </button>
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              Страница {pagination.page + 1} из {pagination.pageCount}
            </span>
            <button
              type="button"
              onClick={goNext}
              disabled={pagination.page + 1 >= pagination.pageCount}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition enabled:hover:border-sky-300 enabled:hover:text-sky-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:enabled:hover:border-sky-500 dark:enabled:hover:text-sky-400"
            >
              Вперед
            </button>
          </div>
        </header>

        <DataTable
          headers={headers}
          rows={filteredRows}
          onVisibleRangeChange={(startIndex) => {
            pagination.syncByRowIndex(startIndex);
          }}
          scrollToIndex={scrollToIndex}
        />
      </section>
    </main>
  );
}
