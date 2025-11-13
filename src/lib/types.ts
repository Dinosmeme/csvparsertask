export type RowData = Record<string, string>;

export interface CsvDataset {
  id: string;
  fileName: string;
  fileSize: number;
  headers: string[];
  rows: RowData[];
  previewRows: RowData[];
  rowCount: number;
  truncated: boolean;
  createdAt: number;
}

export const MAX_ROWS = 100_000;
export const PREVIEW_ROW_COUNT = 10;
