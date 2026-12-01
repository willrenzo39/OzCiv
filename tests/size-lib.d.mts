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
