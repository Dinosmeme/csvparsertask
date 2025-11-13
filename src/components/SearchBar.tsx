"use client";

import clsx from "clsx";
import { Filter, X } from "lucide-react";
import { formatNumber } from "@/lib/utils";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
  totalCount: number;
  filteredCount: number;
  isSearching: boolean;
  className?: string;
};

export function SearchBar({
  value,
  onChange,
  onReset,
  totalCount,
  filteredCount,
  isSearching,
  className,
}: SearchBarProps) {
  const placeholder =
    totalCount > 0
      ? "Введите запрос для поиска по всем столбцам…"
      : "Загрузите данные, чтобы начать поиск";

  return (
    <section
      className={clsx(
        "w-full rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/60",
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 transition focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:focus-within:border-sky-500 dark:focus-within:ring-sky-900/40">
          <Filter className="size-5 text-slate-400 dark:text-slate-500" />
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            type="text"
            placeholder={placeholder}
            className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {value && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              aria-label="Очистить поиск"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="min-w-[180px] rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3 text-right text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
          <p>Всего: {formatNumber(totalCount)}</p>
          <p>
            Найдено:{" "}
            {isSearching ? (
              <span className="text-sky-500 dark:text-sky-400">поиск…</span>
            ) : (
              formatNumber(filteredCount)
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
