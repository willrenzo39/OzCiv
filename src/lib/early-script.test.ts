import { describe, expect, it } from "vitest";
import { EARLY_KEY, earlyScript, FIRST_STAGE } from "./data";

// PHASES 6.3a-2, ruling 1: a map page's inline script. Its text is built from FIRST_STAGE alone; run,
// it keeps one promise for each of the seven addresses, in that order, each with a handler attached
// so that a failure is not reported as unhandled.
describe("6.3a-2 ruling 1: the early script", () => {
  it("asks for the seven first-stage files, in order", () => {
    const text = earlyScript();
    expect(text).not.toMatch(/[<>]/);
    const asked: string[] = [];
    const returned: Promise<Response>[] = [];
    const handled: string[] = [];
    const fakeWindow: Record<string, unknown> = {};
    const fakeFetch = (url: string) => {
      asked.push(url);
      const promise = new Promise<Response>(() => {});
      const then = promise.then.bind(promise);
      promise.then = ((ok?: unknown, fail?: unknown) => {
        if (fail) handled.push(url);
        return then(ok as never, fail as never);
      }) as typeof promise.then;
      promise.catch = ((fail: unknown) => {
        handled.push(url);
        return then(undefined, fail as never);
      }) as typeof promise.catch;
      returned.push(promise);
      return promise;
    };
    new Function("window", "fetch", text)(fakeWindow, fakeFetch);
    const addresses = FIRST_STAGE.map((name) => `/data/${name}.v1.json`);
    expect(asked).toEqual(addresses);
    expect(Object.keys(fakeWindow)).toEqual([EARLY_KEY]);
    const record = fakeWindow[EARLY_KEY] as Record<string, unknown>;
    expect(Object.keys(record)).toEqual(addresses);
    // Each kept promise is the one fetch returned, not the handler's.
    addresses.forEach((u, i) => expect(record[u]).toBe(returned[i]));
    expect(handled).toEqual(addresses);
  });
});
