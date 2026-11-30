import { describe, expect, it } from "vitest";
import { DEFAULT_URL_STATE, parseUrlState, writeUrlState } from "./urlstate";

const roundTrip = (
  search: string,
  known?: Parameters<typeof parseUrlState>[1],
) => writeUrlState(parseUrlState(search, known));

describe("acceptance row 14: URL state", () => {
  it("parses ?layer=gold&r=11703&vs=20604 and writes it back unchanged", () => {
    const state = parseUrlState("?layer=gold&r=11703&vs=20604");
    expect(state).toMatchObject({
      layer: "gold",
      r: "11703",
      vs: "20604",
      v: null,
    });
    expect(writeUrlState(state)).toBe("?layer=gold&r=11703&vs=20604");
    const known = { regions: new Set(["11703", "20604"]) };
    expect(roundTrip("?layer=gold&r=11703&vs=20604", known)).toBe(
      "?layer=gold&r=11703&vs=20604",
    );
  });

  it("writes ?layer=terrain back as nothing", () => {
    expect(roundTrip("?layer=terrain")).toBe("");
    expect(writeUrlState(DEFAULT_URL_STATE)).toBe("");
  });

  it("reads ?layer=moon&hz=fire as the terrain layer with no hz, and does not throw", () => {
    const state = parseUrlState("?layer=moon&hz=fire");
    expect(state.layer).toBe("terrain");
    expect(state.hz).toBe("cyclones");
    expect(writeUrlState(state)).toBe("");
  });

  it("round-trips v=63.00,136.83,62.00, and reads v=63,136.83,62.0 as the same view", () => {
    expect(roundTrip("?v=63.00,136.83,62.00")).toBe("?v=63.00,136.83,62.00");
    expect(parseUrlState("?v=63,136.83,62.0").v).toEqual(
      parseUrlState("?v=63.00,136.83,62.00").v,
    );
    expect(roundTrip("?v=63,136.83,62.0")).toBe("?v=63.00,136.83,62.00");
  });

  it("reads hz only on the Hazards layer and badge only on the Badges layer", () => {
    expect(roundTrip("?layer=hazards&hz=fire")).toBe("?layer=hazards&hz=fire");
    expect(roundTrip("?layer=hazards&hz=cyclones")).toBe("?layer=hazards");
    expect(roundTrip("?layer=hazards&hz=lava")).toBe("?layer=hazards");
    expect(roundTrip("?layer=gold&hz=fire&badge=mining_hub")).toBe(
      "?layer=gold",
    );
    expect(roundTrip("?layer=badges&badge=renewable_powerhouse")).toBe(
      "?layer=badges&badge=renewable_powerhouse",
    );
  });

  it("drops an unknown badge or region when the known lists are given", () => {
    const known = {
      badges: new Set(["mining_hub"]),
      regions: new Set(["11703"]),
    };
    expect(roundTrip("?layer=badges&badge=mining_hub&r=11703", known)).toBe(
      "?layer=badges&badge=mining_hub&r=11703",
    );
    expect(roundTrip("?layer=badges&badge=moon&r=99999&vs=11703", known)).toBe(
      "?layer=badges&vs=11703",
    );
  });

  it("falls back on malformed values, never throwing", () => {
    for (const search of [
      "?r=1170",
      "?r=11703x",
      "?r=%3Cscript%3E",
      "?layer=badges&badge=Mining-Hub",
      "?v=63,136.83",
      "?v=63,136.83,0",
      "?v=63,136.83,-5",
      "?v=0x10,1,2",
      "?v=Infinity,1,2",
      "?v=1e400,1,2",
      "?v=,,",
      "?v=1,2,3,4",
      "?layer=",
      "?layer=GOLD",
      "?%E0%A4%A=1",
    ]) {
      expect(() => parseUrlState(search), search).not.toThrow();
      expect(roundTrip(search), search).toBe(
        search.startsWith("?layer=badges") ? "?layer=badges" : "",
      );
    }
  });

  it("writes the parameters in a fixed order, whatever order they came in", () => {
    expect(roundTrip("?v=1.5,2.25,30&vs=20604&r=11703&layer=food")).toBe(
      "?layer=food&r=11703&vs=20604&v=1.50,2.25,30.00",
    );
  });

  it("accepts a search string with or without its question mark", () => {
    expect(parseUrlState("layer=gold").layer).toBe("gold");
    expect(parseUrlState("").layer).toBe("terrain");
  });

  it("never writes -0.00", () => {
    expect(
      writeUrlState({ ...DEFAULT_URL_STATE, v: { cx: -0.001, cy: 1, s: 10 } }),
    ).toBe("?v=0.00,1.00,10.00");
  });
});
