export interface ExtractedDate {
  originalText: string;
  formatted: string; // YYYY-MM-DD
}

export type ExtractionStatus = 'idle' | 'processing' | 'success' | 'error';
