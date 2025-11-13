import { CsvUploader } from "@/components/CsvUploader";
import { CsvPreview } from "@/components/CsvPreview";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 pt-14 md:px-12 lg:px-20">
      <section className="max-w-2xl space-y-4">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Просматривайте и ищите по CSV-файлам прямо в браузере
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400">
          Загрузите файл с данными, дождитесь окончания парсинга и перейдите к
          экрану поиска. Никаких серверов или баз данных — всё работает локально
          в памяти браузера.
        </p>
        <ul className="list-disc space-y-1 px-5 text-sm text-slate-500 dark:text-slate-400">
          <li>Парсинг через PapaParse в worker-режиме</li>
          <li>Поиск по всем столбцам с дебаунсом</li>
          <li>Виртуализированная таблица на react-window</li>
        </ul>
      </section>

      <CsvUploader />

      <CsvPreview className="mt-4" />
    </main>
  );
}
