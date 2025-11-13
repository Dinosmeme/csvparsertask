import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CsvProvider } from "@/context/CsvContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CSV Viewer",
  description:
    "Клиентское приложение для загрузки, просмотра и поиска по CSV-файлам.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100`}
      >
        <CsvProvider>
          <div className="min-h-screen bg-slate-100 pb-16 dark:bg-slate-900">
            {children}
          </div>
        </CsvProvider>
      </body>
    </html>
  );
}
