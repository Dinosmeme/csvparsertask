"use client";

import clsx from "clsx";
import { useCsvContext } from "@/context/CsvContext";
import { PREVIEW_ROW_COUNT } from "@/lib/types";
import { formatBytes, formatNumber } from "@/lib/utils";

type CsvPreviewProps = {
  className?: string;
};

export function CsvPreview({ className }: CsvPreviewProps) {
  const { dataset } = useCsvContext();

  if (!dataset) {
    return (
      <div
        className={clsx(
          "w-full rounded-lg border border-slate-200 bg-white/60 p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400",
          className
        )}
      >
        Загрузите CSV, чтобы увидеть предпросмотр первых строк.
      </div>
    );
  }

  const { headers, previewRows, rowCount, truncated, fileName, fileSize } =
    dataset;

  return (
    <section
      className={clsx(
        "w-full rounded-xl border border-slate-200 bg-white/80 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/60",
        className
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 text-sm dark:border-slate-800">
        <div className="space-y-1">
          <p className="font-medium text-slate-800 dark:text-slate-100">
            Предпросмотр файла
          </p>
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            {fileName} • {formatBytes(fileSize)} • {formatNumber(rowCount)}{" "}
            строк
            {truncated && (
              <span className="ml-1 text-amber-500 dark:text-amber-400">
                (усечено)
              </span>
            )}
          </span>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Показываем первые {Math.min(previewRows.length, PREVIEW_ROW_COUNT)}{" "}
          строк
        </span>
      </header>

      <div className="max-h-80 overflow-auto">
        <table className="w-full min-w-[600px] border-separate border-spacing-0 text-sm">
          <thead className="sticky top-0 z-10 bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className="border-b border-slate-200 px-4 py-3 font-semibold dark:border-slate-700"
                >
                  {header || (
                    <span className="text-slate-400">Без названия</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-900">
            {previewRows.map((row, index) => (
              <tr
                key={index}
                className="odd:bg-slate-50/60 even:bg-white dark:odd:bg-slate-900/40 dark:even:bg-slate-900/20"
              >
                {headers.map((header) => (
                  <td
                    key={header}
                    className="border-b border-slate-100 px-4 py-3 text-slate-700 dark:border-slate-800 dark:text-slate-200"
                  >
                    {row[header] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
            {previewRows.length === 0 && (
              <tr>
                <td
                  colSpan={headers.length}
                  className="px-4 py-6 text-center text-slate-500 dark:text-slate-400"
                >
                  Нет данных для отображения.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
