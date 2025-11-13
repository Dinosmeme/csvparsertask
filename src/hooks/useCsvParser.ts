"use client";

import { useCallback, useState } from "react";
import Papa from "papaparse";
import { createDatasetId } from "@/lib/utils";
import { MAX_ROWS, PREVIEW_ROW_COUNT } from "@/lib/types";
import type { CsvDataset, RowData } from "@/lib/types";

type ParseOptions = {
  file: File;
  maxRows?: number;
  onProgress?: (progress: number, processedRows: number) => void;
};

type ParseError = {
  message: string;
};

function sanitizeRow(row: RowData): RowData {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [key.trim(), String(value ?? "")])
  );
}

export function useCsvParser() {
  const [isParsing, setIsParsing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const parseFile = useCallback(
    async ({ file, maxRows = MAX_ROWS, onProgress }: ParseOptions) => {
      setIsParsing(true);
      setProgress(0);
      setError(null);

      return await new Promise<CsvDataset>((resolve, reject) => {
        const rows: RowData[] = [];
        let headers: string[] | null = null;
        let processedRows = 0;
        let truncated = false;
        let firstError: ParseError | null = null;

        Papa.parse<RowData>(file, {
          header: true,
          skipEmptyLines: "greedy",
          worker: true,
          chunkSize: 1024 * 1024,
          chunk: (results, parser) => {
            if (!headers || headers.length === 0) {
              headers = (results.meta.fields ?? []).map((field) => field ?? "");
            }

            if (results.errors.length > 0 && !firstError) {
              firstError = { message: results.errors[0]?.message ?? "Unknown" };
            }

            const incomingRows = (results.data ?? []).filter(
              (row) => Object.keys(row).length > 0
            );

            for (const row of incomingRows) {
              if (processedRows >= maxRows) {
                truncated = true;
                parser.abort();
                break;
              }

              rows.push(sanitizeRow(row));
              processedRows += 1;
            }

            const nextProgress = Math.min(processedRows / maxRows, 1);
            setProgress(nextProgress);
            onProgress?.(nextProgress, processedRows);
          },
          complete: () => {
            setIsParsing(false);
            setProgress(1);

            if (firstError) {
              setError(firstError.message);
            }

            if (processedRows === 0) {
              const emptyError = new Error("Файл не содержит данных.");
              setError(emptyError.message);
              reject(emptyError);
              return;
            }

            const dataset: CsvDataset = {
              id: createDatasetId(file),
              fileName: file.name,
              fileSize: file.size,
              headers:
                headers && headers.length > 0
                  ? headers
                  : Object.keys(rows[0] ?? {}),
              rows,
              previewRows: rows.slice(0, PREVIEW_ROW_COUNT),
              rowCount: rows.length,
              truncated,
              createdAt: Date.now(),
            };

            resolve(dataset);
          },
          error: (parseError) => {
            setIsParsing(false);
            setError(parseError.message);
            reject(parseError);
          },
        });
      });
    },
    []
  );

  const resetError = useCallback(() => setError(null), []);

  return {
    parseFile,
    isParsing,
    progress,
    error,
    resetError,
  };
}
