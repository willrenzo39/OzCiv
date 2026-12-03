// The share cards (PHASES 5.2c, rulings 4 and 6; DESIGN.md §7; design/share-card.html, matched and
// not imported): 1,200 × 630 pictures that the build makes with next/og's ImageResponse, in Roboto
// Condensed from the two committed font files (ADR-0015). The generator lays out with flex boxes
// only: every box with more than one child says `display: flex`, and a line the design breaks is
// two boxes. The maps are SVG strings from src/lib/sharemap.ts, shown as images from a data address.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isValidElement, type CSSProperties, type ReactNode } from "react";
import { ImageResponse } from "next/og";
import type { SiteData } from "../../lib/data";
import {
  ICON_STROKE,
  ICONS,
  SOLID_ICONS,
  type IconName,
} from "../../lib/icons";
import { panelModel } from "../../lib/panel";
import { homeCounts } from "../../lib/share";
import {
  homeMapSvg,
  LOCATOR,
  locatorSvg,
  SHARE_MAP,
  shareMapSvg,
} from "../../lib/sharemap";
import { MAP, UI } from "../../lib/tokens";
import { cmapCodePoints, missingGlyphs } from "./glyphs";

// Read once, when the module loads (ruling 4): the build fetches nothing.
const FONTS = join(process.cwd(), "src", "assets", "fonts");
const REGULAR = readFileSync(join(FONTS, "RobotoCondensed-Regular.ttf"));
const BOLD = readFileSync(join(FONTS, "RobotoCondensed-Bold.ttf"));
const FAMILY = "Roboto Condensed";
const COVERED = [cmapCodePoints(REGULAR), cmapCodePoints(BOLD)];

export const CARD = { width: 1200, height: 630 } as const;
/** The left side, its 4 px `ink` edge included. */
const LEFT = SHARE_MAP.left;
/** The foot strip, its 3 px rule included: the design's 12 + 14 px padding round two 18 px lines. */
const FOOT = 66;

/** The name's size by its length (ruling 4): 78 px up to 22 characters, 64 up to 30, else 52. */
export function nameSize(name: string): number {
  return name.length <= 22 ? 78 : name.length <= 30 ? 64 : 52;
}

/** Each yield's short caption on the card (ruling 4), in the strip's order. */
const CARD_CAPTIONS: Record<string, string> = {
  gold: "a week",
  food: "of jobs",
  production: "of jobs",
  science: "of 100",
  housing: "to income",
  hazard: "disasters",
};

const svgData = (svg: string) =>
  `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

const flex = (style: CSSProperties = {}): CSSProperties => ({
  display: "flex",
  ...style,
});

/** The wordmark: the hexagon and OZCIV (design/share-card.html's `.top b`). */
function Wordmark() {
  const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 22" width="20" height="22"><path d="M10 1.2 18.6 6v10L10 20.8 1.4 16V6z" fill="none" stroke="${UI.ink}" stroke-width="2"/><path d="M10 6.4 14 8.7v4.6l-4 2.3-4-2.3V8.7z" fill="${UI.ink}"/></svg>`;
  return (
    <div
      style={flex({
        alignItems: "center",
        gap: 8,
        color: UI.ink,
        fontSize: 22,
        fontWeight: 700,
        lineHeight: 1,
        letterSpacing: 3.5,
      })}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws <img>, not next/image */}
      <img src={svgData(mark)} width={20} height={22} alt="" />
      <div>OZCIV</div>
    </div>
  );
}

/** The top line: the wordmark, then the where-line in muted capitals. */
function Top({ where }: { where: string | null }) {
  return (
    <div style={flex({ alignItems: "center", gap: 12 })}>
      <Wordmark />
      {where && (
        <div
          style={{
            fontSize: 17,
            color: UI.muted,
            textTransform: "uppercase",
            letterSpacing: 1.7,
          }}
        >
          {where}
        </div>
      )}
    </div>
  );
}

function Name({ text, size }: { text: string; size: number }) {
  return (
    <div
      style={{
        marginTop: 18,
        fontSize: size,
        lineHeight: 0.94,
        fontWeight: 700,
        letterSpacing: size * 0.02,
        textTransform: "uppercase",
        color: UI.ink,
      }}
    >
      {text}
    </div>
  );
}

function Aka({ text }: { text: string }) {
  return (
    <div style={{ marginTop: 10, fontSize: 21, color: UI.muted }}>{text}</div>
  );
}

/** The badge's icon on a `seal` hexagon, 76 × 86 px. */
function Seal({ icon }: { icon: IconName }) {
  const solid = SOLID_ICONS.has(icon);
  const glyph = solid
    ? `fill="${UI.sealInk}"`
    : `fill="none" stroke="${UI.sealInk}" stroke-width="${ICON_STROKE}" stroke-linecap="round" stroke-linejoin="round"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 86" width="76" height="86"><polygon points="38,0 76,21.5 76,64.5 38,86 0,64.5 0,21.5" fill="${UI.seal}"/><g transform="translate(18 23) scale(${40 / 24})"><path d="${ICONS[icon]}" ${glyph}/></g></svg>`;
  // eslint-disable-next-line @next/next/no-img-element -- next/og draws <img>, not next/image
  return <img src={svgData(svg)} width={76} height={86} alt="" />;
}

function Badge({
  icon,
  name,
  sentence,
}: {
  icon: IconName;
  name: string;
  sentence: string;
}) {
  return (
    <div
      style={flex({
        marginTop: 20,
        paddingTop: 18,
        borderTop: `4px solid ${UI.ink}`,
        alignItems: "center",
        gap: 18,
      })}
    >
      <Seal icon={icon} />
      <div style={flex({ flexDirection: "column", flex: 1 })}>
        <div
          style={{
            fontSize: 38,
            lineHeight: 1,
            fontWeight: 700,
            letterSpacing: 1.5,
            textTransform: "uppercase",
          }}
        >
          {name}
        </div>
        <div style={{ marginTop: 6, fontSize: 23, lineHeight: 1.22 }}>
          {sentence}
        </div>
      </div>
    </div>
  );
}

type CardYield = {
  id: string;
  name: string;
  number: string;
  value: string;
};

function Yield({ y, first }: { y: CardYield; first: boolean }) {
  const n = Number(y.number);
  const none = !Number.isFinite(n);
  return (
    <div
      style={flex({
        flex: 1,
        flexDirection: "column",
        alignItems: "center",
        padding: "12px 0",
        borderLeft: first ? "none" : `1px solid ${UI.rule}`,
      })}
    >
      <div
        style={{
          fontSize: 13,
          color: UI.muted,
          textTransform: "uppercase",
          letterSpacing: 1.3,
        }}
      >
        {y.name}
      </div>
      <div
        style={{
          margin: "3px 0 5px",
          fontSize: 50,
          lineHeight: 1,
          fontWeight: none ? 400 : 700,
          color: none ? UI.muted : UI.ink,
        }}
      >
        {y.number}
      </div>
      <div style={flex({ gap: 2, marginBottom: 6 })}>
        {Array.from({ length: 10 }, (_, k) => (
          <div
            key={k}
            style={{
              width: 5,
              height: 10,
              background: !none && k < n ? UI.pip : UI.rule,
            }}
          />
        ))}
      </div>
      <div
        style={{
          fontSize: 15,
          lineHeight: 1.15,
          whiteSpace: "nowrap",
          color: none ? UI.muted : UI.ink,
        }}
      >
        {y.value}
      </div>
      {/* The design leaves the second line empty for a yield with no data. */}
      <div style={{ fontSize: 15, lineHeight: 1.15, whiteSpace: "nowrap" }}>
        {none ? " " : CARD_CAPTIONS[y.id]}
      </div>
    </div>
  );
}

function Yields({ strip }: { strip: CardYield[] }) {
  return (
    <div
      style={flex({
        marginTop: "auto",
        border: `3px solid ${UI.ink}`,
        borderRadius: 3,
      })}
    >
      {strip.map((y, i) => (
        <Yield key={y.id} y={y} first={i === 0} />
      ))}
    </div>
  );
}

/** The left side: `panel`, 668 px with its 4 px `ink` edge, the design's padding. */
function Left({ children }: { children: ReactNode }) {
  return (
    <div
      style={flex({
        position: "absolute",
        left: 0,
        top: 0,
        width: LEFT,
        height: CARD.height,
        padding: "40px 44px 34px 48px",
        flexDirection: "column",
        background: UI.panel,
        color: UI.ink,
        borderRight: `4px solid ${UI.ink}`,
      })}
    >
      {children}
    </div>
  );
}

/**
 * The foot strip: `sea` with a 3 px `ink` rule above it, a note at the left, two lines at the right.
 * The right side never moves or shrinks; the note takes the room left, on two balanced lines where
 * one does not fit (Fable's check of 6e5f3b5: the Sunshine Coast's and Wollongong's notes). The note
 * is drawn here and not passed in as a fragment: Satori lays a fragment out as a box that does not
 * shrink, and the words then run under the right side.
 */
function Foot({
  note,
  right,
}: {
  note: { mark?: string; text: string } | null;
  right: [string, string];
}) {
  return (
    <div
      style={flex({
        position: "absolute",
        left: LEFT,
        top: CARD.height - FOOT,
        width: CARD.width - LEFT,
        height: FOOT,
        padding: "0 22px 0 26px",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        fontSize: 14.5,
        lineHeight: 1.25,
        background: MAP.sea,
        color: MAP.seaInk,
        borderTop: `3px solid ${UI.ink}`,
      })}
    >
      <div style={flex({ alignItems: "center", flexShrink: 1, minWidth: 0 })}>
        {note?.mark && (
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              border: "2px solid currentColor",
              borderRadius: 2,
              padding: "1px 6px",
              marginRight: 8,
              flexShrink: 0,
              whiteSpace: "nowrap",
            }}
          >
            {note.mark}
          </div>
        )}
        {note && (
          <div style={{ flexShrink: 1, minWidth: 0, textWrap: "balance" }}>
            {note.text}
          </div>
        )}
      </div>
      <div
        style={flex({
          flexDirection: "column",
          alignItems: "flex-end",
          flexShrink: 0,
          whiteSpace: "nowrap",
        })}
      >
        <div>{right[0]}</div>
        <div>{right[1]}</div>
      </div>
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div
      style={flex({
        position: "relative",
        width: CARD.width,
        height: CARD.height,
        background: MAP.sea,
        fontFamily: FAMILY,
        fontWeight: 400,
      })}
    >
      {children}
    </div>
  );
}

function MapImage({ svg, height }: { svg: string; height: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/og draws <img>, not next/image
    <img
      src={svgData(svg)}
      width={SHARE_MAP.width}
      height={height}
      alt=""
      style={{ position: "absolute", left: LEFT, top: 0 }}
    />
  );
}

/** Every string a card's elements draw; the card's own components are pure and are called here. */
function textOf(node: ReactNode): string[] {
  if (typeof node === "string" || typeof node === "number")
    return [String(node)];
  if (Array.isArray(node)) return node.flatMap(textOf);
  if (!isValidElement<{ children?: ReactNode }>(node)) return [];
  if (typeof node.type === "function")
    return textOf((node.type as (p: object) => ReactNode)(node.props));
  return textOf(node.props.children);
}

/**
 * Stops the build where a card's text has a character the two font files lack: next/og would fetch
 * a font for it from Google, or an emoji from a CDN, and the build makes no network call.
 */
export function checkGlyphs(element: ReactNode): void {
  const missing = missingGlyphs(textOf(element), COVERED);
  if (missing.length > 0)
    throw new Error(
      `share card: the Roboto Condensed files have no glyph for ${missing.join(" ")}`,
    );
}

function render(element: ReactNode): ImageResponse {
  checkGlyphs(element);
  return new ImageResponse(<Frame>{element}</Frame>, {
    width: CARD.width,
    height: CARD.height,
    fonts: [
      { name: FAMILY, data: REGULAR, weight: 400, style: "normal" },
      { name: FAMILY, data: BOLD, weight: 700, style: "normal" },
    ],
  });
}

/** A region's card (ruling 4). */
export function regionCard(data: SiteData, regionIndex: number): ImageResponse {
  const region = data.regions.regions[regionIndex];
  const model = panelModel(data, regionIndex);
  const city = data.map.cities.find(
    (c) => c.enlarged && c.regions.includes(region.code),
  );
  const factor = city ? city.factor.toFixed(1) : "";
  const icon = model.badge.icon;
  if (!(icon in ICONS))
    throw new Error(
      `share card: ${region.code}'s badge icon "${icon}" is not in ICONS`,
    );
  return render(
    <>
      <MapImage
        svg={shareMapSvg(data, regionIndex)}
        height={SHARE_MAP.height}
      />
      <div
        style={flex({
          position: "absolute",
          left: CARD.width - 22 - (LOCATOR.width + 6),
          top: 22,
          width: LOCATOR.width + 6,
          height: LOCATOR.height + 6,
          border: `3px solid ${UI.ink}`,
          borderRadius: 3,
          background: UI.panel,
          boxShadow: "4px 4px 0 rgba(8, 30, 37, 0.55)",
        })}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws <img>, not next/image */}
        <img
          src={svgData(locatorSvg(data, regionIndex))}
          width={LOCATOR.width}
          height={LOCATOR.height}
          alt=""
        />
      </div>
      <Foot
        note={
          city
            ? {
                mark: `×${factor}`,
                text: `${city.shortName} is drawn at ${factor} times its true size`,
              }
            : null
        }
        right={["Every number sourced", "Sources on the region's page"]}
      />
      <Left>
        <Top where={model.head.where} />
        <Name text={model.head.name} size={nameSize(model.head.name)} />
        {model.head.aka && <Aka text={model.head.aka} />}
        <Badge
          icon={icon as IconName}
          name={model.badge.name}
          sentence={model.badge.sentence}
        />
        <Yields strip={model.yields.strip} />
      </Left>
    </>,
  );
}

/** The home page's card (ruling 6). */
export function homeCard(data: SiteData): ImageResponse {
  const { hexes, regions } = homeCounts(data);
  const mapHeight = CARD.height - FOOT;
  return render(
    <>
      <MapImage
        svg={homeMapSvg(data, SHARE_MAP.width, mapHeight)}
        height={mapHeight}
      />
      <Foot
        note={{ text: "Eleven cities are drawn larger than life." }}
        right={["Every number sourced", "Sources on every region's page"]}
      />
      <Left>
        <Top where={null} />
        <Name text={`Australia in ${hexes} hexes`} size={78} />
        <Aka text={`${regions} regions. Every number sourced.`} />
      </Left>
    </>,
  );
}
