// The legend card (session 4.2d, rulings 2 to 5; DESIGN.md §3.6 and §6 item 2): 318 px wide, 14 px
// from the map's left and foot. The Hazards choice sits at its top, and the on-map note closes it.
// One component: in the compact and phone layouts (4.2e) the same card opens above the pill.
// Its words come from legendModel.ts. In those two layouts it has a close button at its top right
// (4.2f, ruling 2): the heading comes first on every layer, stops short of the button, and whatever
// follows starts below it. The desktop hides the button and keeps the Hazards buttons first.
// 5.3c, ruling 5: the card is a flex column with the heading and a body under it. In the compact and
// phone layouts HexMap caps the card's height, and what does not fit scrolls inside the body, under
// the heading and the Close button, which stay where they are. Ruling 7: the body is a box that
// does not clip, holding the one that scrolls, whose negative margins and equal padding put its clip
// edge at the card's padding edge at the sides and 4 px outside the content above and below, so a
// focus ring or a long name is not cut and nothing moves; its scroll padding keeps the same 4 px
// round a button that Tab scrolls into view. On the desktop both boxes are dropped
// (`contents`), so their children are the card's, and the Hazards buttons are ordered first.
import { Fragment, useContext, useMemo } from "react";
import { parseHex, textColourOn } from "../../lib/colour";
import type { SiteData } from "../../lib/data";
import { ICON_STROKE, ICONS, SOLID_ICONS } from "../../lib/icons";
import { HAZARDS, type HazardChoice, type LayerChoice } from "../../lib/layers";
import type { View, Viewport } from "../../lib/view";
import { LINK, ReceiptsContext } from "../sources/context";
import { Icon } from "./Icon";
import {
  buildNoteCities,
  legendFor,
  noteCity,
  noteLine,
  type BadgeRow,
  type BadgesLegend,
  type RampLegend,
  type TerrainLegend,
} from "./legendModel";

const DISPLAY = "font-[family-name:var(--font-display)]";
const HEADING = `${DISPLAY} mb-[11px] pr-6 min-[1280px]:mb-[7px] min-[1280px]:pr-0 text-[10.5px] font-normal tracking-[0.09em] text-muted uppercase`;
const FINE = "text-[11px] leading-[1.35] text-muted";

/** A small pointy-top hexagon swatch with a 1 px edge in the text colour. */
function Swatch({ fill }: { fill: string }) {
  return (
    <svg
      viewBox="0 0 14 16"
      aria-hidden="true"
      className="size-[15px] flex-none"
    >
      <path
        d="M7 1l6 3.5v7L7 15l-6-3.5v-7z"
        fill={fill}
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * A badge's colour as a hexagon with its icon inside, in 4.2a's text colour on that colour: how its
 * seat hexes show it on the map.
 */
function BadgeSwatch({ row }: { row: BadgeRow }) {
  const solid = SOLID_ICONS.has(row.icon);
  const ink = textColourOn(parseHex(row.colour));
  return (
    <svg
      viewBox="0 0 20 22"
      aria-hidden="true"
      className="h-[19px] w-[17px] flex-none"
    >
      <path
        d="M10 1l8.5 5v10L10 21l-8.5-5V6z"
        fill={row.colour}
        stroke="currentColor"
        strokeWidth="1"
      />
      <svg x="4" y="5" width="12" height="12" viewBox="0 0 24 24">
        <path
          d={ICONS[row.icon]}
          fill={solid ? ink : "none"}
          stroke={solid ? "none" : ink}
          strokeWidth={solid ? undefined : ICON_STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </svg>
  );
}

// 6.1a, ruling 4: a Terrain row's name wraps inside its own row, which grows; in a narrow font it
// stays on one line as before.
function Terrain({ model }: { model: TerrainLegend }) {
  return (
    <>
      <div className="grid grid-cols-3 gap-x-2.5 gap-y-[5px]">
        {model.classes.map((c) => (
          <span key={c.name} className="flex items-center gap-1.5">
            <Swatch fill={c.fill} />
            <span className="min-w-0">{c.name}</span>
          </span>
        ))}
      </div>
      <div className="mt-[7px] grid grid-cols-2 gap-x-2.5 gap-y-1 border-t border-rule pt-[7px] text-muted">
        {model.features.map((f) => (
          <span key={f.name} className="flex items-center gap-1.5">
            {f.fill ? (
              <Swatch fill={f.fill} />
            ) : (
              <Icon name="terrain" className="size-[15px] flex-none text-ink" />
            )}
            <span className="min-w-0">{f.name}</span>
          </span>
        ))}
      </div>
    </>
  );
}

function Ramp({ model }: { model: RampLegend }) {
  return (
    <>
      <div className="flex gap-2">
        {model.none && (
          <div className="flex flex-none flex-col items-center">
            <i
              className="block h-[14px] w-[14px] rounded-[2px]"
              style={{ background: model.none }}
            />
            <span className="mt-[3px] text-[11px] text-muted">none</span>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="grid h-[14px] grid-cols-10 overflow-hidden rounded-[2px]">
            {model.steps.map((c) => (
              <i key={c} className="block" style={{ background: c }} />
            ))}
          </div>
          <div className="relative h-[20px] text-[11px] text-muted">
            <span
              data-testid="legend-min"
              className="absolute top-[3px] left-0"
            >
              {model.low}
            </span>
            {model.median !== null && (
              <span
                data-testid="legend-median"
                className="absolute top-[3px] left-1/2 -translate-x-1/2 text-ink before:absolute before:-top-[20px] before:left-1/2 before:h-[19px] before:-translate-x-1/2 before:border-l-2 before:border-ink before:content-['']"
              >
                {model.median}
              </span>
            )}
            <span
              data-testid="legend-max"
              className="absolute top-[3px] right-0 text-right"
            >
              {model.high}
            </span>
          </div>
        </div>
      </div>
      <p className={FINE}>{model.fine}</p>
    </>
  );
}

// 5.3c, ruling 9: where the names fit, the columns share the card's width as before and each row is
// 21 px. Where they do not (a wider font), a column is narrowed to what the card allows, a name that
// does not fit breaks onto a second line, and only its own row grows.
function Badges({
  model,
  chosen,
  onChoose,
}: {
  model: BadgesLegend;
  chosen: string | null;
  onChoose: (badge: string | null) => void;
}) {
  return (
    <ul
      aria-label="Badges"
      className="grid auto-cols-[minmax(0,auto)] grid-flow-col grid-rows-[repeat(10,auto)] gap-x-2.5"
    >
      {model.rows.map((r) => {
        const on = r.id === chosen;
        return (
          <li key={r.id}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onChoose(on ? null : r.id)}
              className={`flex min-h-[21px] w-full items-center gap-1.5 text-left ${
                chosen !== null && !on ? "opacity-45" : ""
              } ${on ? "font-bold" : ""}`}
            >
              <BadgeSwatch row={r} />
              <span className="min-w-0">{r.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** The card's heading line: the layer's name, and for a ramp its measure and period. */
function Heading({
  model,
}: {
  model: TerrainLegend | RampLegend | BadgesLegend;
}) {
  return (
    <h3 className={HEADING}>
      {model.kind === "ramp" ? (
        <>
          <b className="font-bold text-ink">{model.title}</b> · {model.label} ·{" "}
          {model.period}
        </>
      ) : (
        <b className="font-bold text-ink">
          {model.kind === "terrain" ? "Terrain" : "Badges"}
        </b>
      )}
    </h3>
  );
}

function HazardButtons({
  hz,
  onChoose,
}: {
  hz: HazardChoice;
  onChoose: (hz: HazardChoice) => void;
}) {
  return (
    // 6.1a, ruling 4 as amended: a label stays on one line; the row wraps, and a button that does
    // not fit beside the others takes a row of its own.
    <div className="mb-2.5 flex flex-wrap gap-1 min-[1280px]:order-first">
      {HAZARDS.map((h) => {
        const on = h.id === hz;
        return (
          <button
            key={h.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChoose(h.id)}
            className={`h-7 flex-1 rounded-[3px] border-[1.5px] border-ink px-1 text-[12px] whitespace-nowrap ${
              on ? "bg-ink font-bold text-panel" : "bg-panel text-ink"
            }`}
          >
            {h.name}
          </button>
        );
      })}
    </div>
  );
}

export function Legend({
  data,
  choice,
  seen,
  onChange,
  onClose,
  id,
  className = "bottom-[14px] left-[14px] w-[318px]",
}: {
  data: SiteData;
  choice: LayerChoice;
  /** The view the base was last drawn at, for the note's first line. */
  seen: { view: View; viewport: Viewport } | null;
  onChange: (next: LayerChoice) => void;
  /** Closes the pill's card: the close button, shown in the compact and phone layouts (4.2f). */
  onClose?: () => void;
  id?: string;
  /** Where the layout puts the card, and whether it shows (4.2e). */
  className?: string;
}) {
  const model = useMemo(() => legendFor(data, choice), [data, choice]);
  const cities = useMemo(() => buildNoteCities(data), [data]);
  const trueSize = useMemo(
    () =>
      data.map.cities
        .filter((c) => !c.enlarged)
        .map((c) => c.shortName)
        .join(" and "),
    [data],
  );
  const city = seen ? noteCity(cities, seen.view, seen.viewport) : null;
  const line = noteLine(city, cities.length);
  const openReceipts = useContext(ReceiptsContext);

  return (
    <section
      id={id}
      aria-label="Legend"
      className={`absolute rounded-[3px] border-2 border-ink bg-panel px-3 pt-2.5 pb-[9px] text-[12px] text-ink shadow-[var(--shadow-card)] ${className}`}
    >
      {onClose && (
        <button
          type="button"
          aria-label="Close legend"
          onClick={onClose}
          className="absolute top-0 right-0 flex size-9 items-center justify-center text-ink min-[1280px]:hidden"
        >
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="size-[12px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
        </button>
      )}
      <Heading model={model} />
      <div className="flex min-h-0 flex-col min-[1280px]:contents">
        <div className="-mx-3 -my-1 flex min-h-0 flex-col overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-1 scroll-py-1 min-[1280px]:contents">
          {choice.layer === "hazards" && (
            <HazardButtons
              hz={choice.hz}
              onChoose={(hz) => onChange({ ...choice, hz })}
            />
          )}
          {model.kind === "terrain" && <Terrain model={model} />}
          {model.kind === "ramp" && <Ramp model={model} />}
          {model.kind === "badges" && (
            <Badges
              model={model}
              chosen={choice.badge}
              onChoose={(badge) => onChange({ ...choice, badge })}
            />
          )}
          <div className="mt-2 border-t border-rule pt-2">
            <p
              data-testid="note-line"
              className="flex items-baseline gap-2 leading-[1.35]"
            >
              <span
                className={`${DISPLAY} flex-none rounded-[2px] border-[1.5px] border-current px-1 text-[11px] font-bold`}
              >
                {line.chip}
              </span>
              <span>
                {line.text}{" "}
                <button
                  type="button"
                  onClick={(e) =>
                    openReceipts({ tab: "bends" }, e.currentTarget)
                  }
                  className={LINK}
                >
                  {line.link}
                </button>
              </span>
            </p>
            <p data-testid="note-list" className={`${FINE} mt-[5px]`}>
              {cities.map((c, i) => (
                <Fragment key={c.shortName}>
                  {i > 0 && " · "}
                  <span data-testid="note-city">
                    {c.shortName} {c.chip}
                  </span>
                </Fragment>
              ))}
              . {trueSize} is drawn at about true size.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
