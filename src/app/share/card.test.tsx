// review (5.2c security pass): the card stops on a character the font files lack, before next/og
// would fetch one, and passes the text every real card draws.
import { describe, expect, it } from "vitest";
import { checkGlyphs } from "./card";

function Line({ text }: { text: string }) {
  return <div>{text}</div>;
}

describe("review: checkGlyphs", () => {
  it("passes the card's own characters, inside components too", () => {
    expect(() =>
      checkGlyphs(
        <div>
          <Line text="Sydney Inner City · Finance District" />
          {["×2.6", 50]}
        </div>,
      ),
    ).not.toThrow();
  });

  it("names a character neither font holds, inside a component", () => {
    expect(() => checkGlyphs(<Line text="Café 漢" />)).toThrow(/漢/);
    expect(() => checkGlyphs(<div>{"a 🙂"}</div>)).toThrow(/🙂/);
  });
});
