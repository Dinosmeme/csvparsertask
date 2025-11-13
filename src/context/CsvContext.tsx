"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { CsvDataset } from "@/lib/types";

type CsvContextValue = {
  dataset: CsvDataset | null;
  setDataset: (dataset: CsvDataset) => void;
  clearDataset: () => void;
};

const CsvContext = createContext<CsvContextValue | undefined>(undefined);

export function CsvProvider({ children }: { children: React.ReactNode }) {
  const [dataset, setDatasetState] = useState<CsvDataset | null>(null);

  const value = useMemo<CsvContextValue>(
    () => ({
      dataset,
      setDataset: setDatasetState,
      clearDataset: () => setDatasetState(null),
    }),
    [dataset]
  );

  return <CsvContext.Provider value={value}>{children}</CsvContext.Provider>;
}

export function useCsvContext() {
  const context = useContext(CsvContext);

  if (!context) {
    throw new Error("useCsvContext must be used within a CsvProvider");
  }

  return context;
}
