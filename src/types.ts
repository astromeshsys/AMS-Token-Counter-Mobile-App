export interface MetricResults {
  lines: number;
  characters: number;
  words: number;
  estimatedTokens: number; // Offline fast approximation
  precisionTokens: number | null; // Online actual count from Gemini API
  kbSize: number; // Volatile memory size of currently loaded script in KB
  estimatedGeminiCostInput: number; // Calculated cost for input (approx/exact)
  estimatedGeminiCostOutput: number; // Suggested calculation for prospective completion
}

export type TextSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface CodeFileMeta {
  name: string;
  size: number;
  type: string;
  lastModified: number;
}
