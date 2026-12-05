// Types for lighthouse-lib.mjs, for src/lib/lighthouse.test.ts.
export type PageFigures = {
  page: string;
  performance: number;
  accessibility: number;
  lcp: number;
  tbt: number;
  cls: number;
  ordinaryLcp: number;
};
/** The fields of a Lighthouse result the command reads. */
export type Lhr = {
  categories: Record<string, { score: number | null } | undefined>;
  audits: Record<string, { numericValue?: number } | undefined>;
};
export const BAR: {
  performance: number;
  accessibility: number;
  ordinaryLcpMs: number;
};
export function middle(values: number[]): number;
export function pageFigures(
  page: string,
  runs: Lhr[],
  ordinary: Lhr,
): PageFigures;
export function verdict(pages: PageFigures[]): {
  pass: boolean;
  failures: string[];
};
export function siteTarget(
  env: Record<string, string | undefined>,
): { serve: true } | { serve: false; origin: string };
