"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { AlertCircle, FileText, UploadCloud } from "lucide-react";
import { useCsvParser } from "@/hooks/useCsvParser";
import { useCsvContext } from "@/context/CsvContext";
import { Loader } from "@/components/Loader";
import { MAX_ROWS } from "@/lib/types";
import { generateSampleCsv } from "@/lib/utils";

const ACCEPTED_TYPES = ["text/csv", "application/vnd.ms-excel"];
const SAMPLE_ROW_COUNT = 5000;

function isCsvFile(file: File) {
  return (
    file.name.toLowerCase().endsWith(".csv") ||
    ACCEPTED_TYPES.includes(file.type)
  );
}

export function CsvUploader() {
  const router = useRouter();
  const { setDataset } = useCsvContext();
  const { parseFile, isParsing, progress, error, resetError } = useCsvParser();
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const sampleRowCountLabel = SAMPLE_ROW_COUNT.toLocaleString("ru-RU");

  const handleFile = useCallback(
    async (file: File | null) => {
      if (!file) return;

      resetError();
      setLocalError(null);
      setWarning(null);

      if (!isCsvFile(file)) {
        setLocalError("Пожалуйста, выберите файл в формате CSV.");
        return;
      }

      try {
        const dataset = await parseFile({
          file,
          onProgress: () => undefined,
        });

        if (dataset.truncated) {
          setWarning(
            `Загружены только первые ${MAX_ROWS.toLocaleString(
              "ru-RU"
            )} строк. Остальные строки опущены.`
          );
        }

        setDataset(dataset);
        router.push("/viewer");
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Не удалось обработать CSV-файл.";
        setLocalError(message);
      }
    },
    [parseFile, resetError, setDataset, router]
  );

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0] ?? null;
      void handleFile(file);
      event.target.value = "";
    },
    [handleFile]
  );

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setDragActive(false);

      const file = event.dataTransfer.files?.[0] ?? null;
      void handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const handleDragEnter = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
  }, []);

  const handleGenerateSample = useCallback(async () => {
    setIsGeneratingSample(true);
    try {
      const csvContent = generateSampleCsv(SAMPLE_ROW_COUNT);
      const sampleFile = new File(
        [csvContent],
        `sample-${SAMPLE_ROW_COUNT}.csv`,
        {
          type: "text/csv",
        }
      );
      await handleFile(sampleFile);
    } catch (sampleError) {
      const message =
        sampleError instanceof Error
          ? sampleError.message
          : "Не удалось сгенерировать CSV-файл.";
      setLocalError(message);
    } finally {
      setIsGeneratingSample(false);
    }
  }, [handleFile]);

  return (
    <section className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white/70 p-8 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
      <header className="mb-6 space-y-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
          <FileText className="size-4" />
          CSV Viewer
        </span>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Загрузите CSV-файл до 100&nbsp;000 строк
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Файл будет обработан локально в браузере с помощью PapaParse. Данные
          никуда не отправляются.
        </p>
      </header>

      <label
        htmlFor="csv-input"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        className={clsx(
          "relative flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-all",
          dragActive
            ? "border-sky-400 bg-sky-50/70 dark:border-sky-500 dark:bg-sky-900/10"
            : "border-slate-200 bg-slate-50/60 hover:border-sky-300 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-sky-500",
          (isParsing || isGeneratingSample) && "pointer-events-none opacity-75"
        )}
      >
        <UploadCloud className="size-10 text-sky-500 dark:text-sky-400" />
        <div className="space-y-1">
          <p className="text-base font-medium text-slate-800 dark:text-slate-200">
            Перетащите файл сюда или выберите вручную
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Поддерживаются файлы CSV до {MAX_ROWS.toLocaleString("ru-RU")}{" "}
            строк. Рекомендуемый размер файла &lt; 10&nbsp;МБ.
          </p>
        </div>

        <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-sky-600 shadow-sm transition hover:bg-sky-50 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-slate-800">
          Выбрать файл
        </span>

        <input
          id="csv-input"
          name="csv-input"
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={handleInputChange}
          disabled={isParsing}
        />
      </label>

      {isParsing && (
        <div className="mt-6 rounded-lg border border-sky-100 bg-sky-50/60 p-4 text-sm text-sky-700 dark:border-sky-900 dark:bg-sky-900/20 dark:text-sky-200">
          <Loader
            inline
            label={`Обработка файла… ${Math.round(progress * 100)}%`}
          />
          <p className="mt-2 text-xs text-sky-600/80 dark:text-sky-300/70">
            При больших файлах это может занять до нескольких секунд. Не
            закрывайте страницу.
          </p>
        </div>
      )}

      {(error || localError || warning) && (
        <div
          className={clsx(
            "mt-6 flex items-start gap-2 rounded-lg border p-4 text-sm",
            error || localError
              ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200"
              : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200"
          )}
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>
            {error ?? localError ?? warning}
            {warning && (
              <span className="block text-xs text-amber-600/80 dark:text-amber-200/80">
                Вы можете уменьшить размер самого файла или перейти к просмотру
                загруженных записей.
              </span>
            )}
          </p>
        </div>
      )}

      <div className="mt-6 space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
        <p className="font-medium">Если хочется сгенерировать</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Мы сгенерируем пример на {sampleRowCountLabel} строк: имена, города,
          суммы заказов и даты регистрации.
        </p>
        <button
          type="button"
          onClick={() => {
            void handleGenerateSample();
          }}
          disabled={isParsing || isGeneratingSample}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-sky-500 dark:hover:bg-sky-400"
        >
          {isGeneratingSample && <Loader inline label="Создаем…" />}
          {!isGeneratingSample && "Сгенерировать демо CSV"}
        </button>
      </div>

      <footer className="mt-6 text-xs text-slate-500 dark:text-slate-400">
        <p>
          Файл будет храниться только в памяти браузера. После обновления
          страницы данные будут удалены.
        </p>
        <p className="mt-1">
          Подсказка: если ваш файл большой, попробуйте разбить его на несколько
          частей или уменьшить количество столбцов.
        </p>
      </footer>
    </section>
  );
}
