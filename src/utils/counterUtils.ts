import { MetricResults } from "../types";

/**
 * Estimates Gemini tokens using a highly tuned offline structural heuristic designed for code.
 * Code typically has a higher token density than plain English text due to syntax symbols,
 * indentation, and dense programming keywords.
 *
 * Formula components:
 * - Alphanumeric program tokens (keywords, identifiers) are typically 3.2 chars/token.
 * - Braces, logic operators, and punctuation usually count as 1 token or 1 token per 1.5 symbols.
 * - Indentation & line structure consume overhead.
 */
export function countTokensOffline(text: string): number {
  if (!text) return 0;

  // 1. Character counts
  const totalLength = text.length;
  if (totalLength === 0) return 0;

  // 2. Identify code keywords and variables (alphanumeric clusters)
  const codeWords = text.match(/[a-zA-Z0-9_]+/g) || [];
  const alphanumericChars = codeWords.join("").length;

  // 3. Count structural symbols that are high-density in programming languages
  const structuralSymbols = (text.match(/[{}[\]();.,+\-*/%=&|^!~<>?:#]/g) || []).length;

  // 4. Heavy indentation character count (tabs or double spaces)
  const indentations = (text.match(/( {2,}|\t)/g) || []).length;

  // Heuristic weighting
  // - Program words typically average ~3.4 characters per token
  const wordTokens = alphanumericChars / 3.4;
  // - Coding symbols almost always represent distinct lexical tokens
  const symbolTokens = structuralSymbols * 0.85;
  // - Indentation overhead (whitespace segments)
  const spacingTokens = indentations * 0.2;

  // Base estimate
  const estimated = Math.ceil(wordTokens + symbolTokens + spacingTokens + 1);

  // Return with a floor & ceiling sanity guard relative to basic character count ratios (typically 1 token = 3-4 chars)
  const minBoundary = Math.ceil(totalLength / 5);
  const maxBoundary = Math.ceil(totalLength / 2.2);

  return Math.max(1, Math.min(maxBoundary, Math.max(minBoundary, estimated)));
}

/**
 * Generates all metrics regarding the parsed code text.
 * Optimized for O(N) performance, skipping heavy operations when unnecessary.
 */
export function calculateCodeMetrics(
  text: string,
  precisionTokens: number | null = null
): MetricResults {
  if (!text) {
    return {
      lines: 0,
      characters: 0,
      words: 0,
      estimatedTokens: 0,
      precisionTokens: null,
      kbSize: 0,
      estimatedGeminiCostInput: 0,
      estimatedGeminiCostOutput: 0,
    };
  }

  // 1. Line count (handling multiple newline representations)
  const lines = text ? text.split(/\r?\n/).length : 0;

  // 2. Characters (direct length, fully UTF-8 safe)
  const characters = text.length;

  // 3. Words (whitespace-segmented blocks)
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  // 4. Offline estimated tokens
  const estimatedTokens = countTokensOffline(text);

  // 5. Volatile size in memory (KB)
  const kbSize = parseFloat((characters / 1024).toFixed(3));

  // 6. Pricing metrics:
  // Gemini 1.5/2.5 Flash Input pricing: $0.075 per 1,000,000 tokens ($0.000075 per 1K tokens)
  // Gemini 1.5/2.5 Flash Output pricing: $0.30 per 1,000,000 tokens ($0.0003 per 1K tokens)
  const activeTokenCount = precisionTokens !== null ? precisionTokens : estimatedTokens;

  const estimatedGeminiCostInput = (activeTokenCount / 1_000_000) * 0.075;
  const estimatedGeminiCostOutput = (activeTokenCount / 1_000_000) * 0.30;

  return {
    lines,
    characters,
    words,
    estimatedTokens,
    precisionTokens,
    kbSize,
    estimatedGeminiCostInput,
    estimatedGeminiCostOutput,
  };
}
