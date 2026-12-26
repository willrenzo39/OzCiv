// Types for size-lib.mjs, for src/lib/size.test.ts.
export type ScriptFile = { src: string; bytes: number; nomodule: boolean };
export type FirstLoad = {
  modern: number;
  withNomodule: number;
  files: ScriptFile[];
  inline: string[];
};
export const LIMIT: number;
export function firstLoad(
  html: string,
  sizeOf: (src: string) => number,
): FirstLoad;
export function report(sums: FirstLoad): { pass: boolean; lines: string[] };
export type DataFile = { name: string; bytes: number };
export const FIRST_STAGE: string[];
export const REST: string[];
export const DATA_LIMIT: number;
export function dataReport(
  first: DataFile[],
  rest: DataFile[],
): { pass: boolean; firstStage: number; total: number; lines: string[] };
