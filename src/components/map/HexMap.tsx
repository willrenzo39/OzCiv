"use client";

// The map (sessions 4.2b to 4.2e) in the three layouts of DESIGN.md §8, chosen by the window's
// width alone (4.2e, ruling 1; the widths are layout.ts's): the top bar; on the desktop the layer
// rail at the left and the legend card over the map; in the compact and phone layouts the chips and
// the pill over the map instead, the pill's strip opening the same legend card above it; the zoom
// buttons except on a phone. The map element holds three canvases (base, overlay, then names on
// top, so the selection outline sits under the names) and carries the data attributes of shared
// ruling 6. It fetches the nine site files when it mounts (shared ruling 2); if they fail, its place
// shows one plain sentence.
import { useCallback, useEffect, useRef, useState } from "react";
import { loadSiteData, type SiteData } from "../../lib/data";
import type { LayerChoice, LayerId } from "../../lib/layers";
import type { View, Viewport } from "../../lib/view";
import { MapController } from "./controller";
import { LayerChips } from "./LayerChips";
import { LayerRail } from "./LayerRail";
import { DESKTOP_FROM } from "./layout";
import { Legend } from "./Legend";
import { Pill } from "./Pill";
import { TopBar } from "./TopBar";
import { ZoomButtons } from "./ZoomButtons";

const LEGEND_ID = "legend";

/** Whether the focus is inside the legend card. */
function focusInLegend(): boolean {
  return !!document.getElementById(LEGEND_ID)?.contains(document.activeElement);
}
const CANVAS_NAME =
  "Map of Australia in hexes. Use search or the table of all regions to read it without the map.";

export default function HexMap() {
  const rootRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const namesRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<MapController | null>(null);
  const [failed, setFailed] = useState(false);
  const [data, setData] = useState<SiteData | null>(null);
  const [choice, setChoice] = useState<LayerChoice | null>(null);
  const [seen, setSeen] = useState<{ view: View; viewport: Viewport } | null>(
    null,
  );
  /** Whether the pill's legend card is open (compact and phone layouts). */
  const [legendOpen, setLegendOpen] = useState(false);
  /** The same, for the controller's listener, which is made once (4.2f, ruling 1). */
  const legendOpenRef = useRef(false);
  const stripRef = useRef<HTMLButtonElement>(null);
  /** Whether the focus was inside the card when the last pointer went down. */
  const focusInLegendAtPress = useRef(false);

  useEffect(() => {
    legendOpenRef.current = legendOpen;
  }, [legendOpen]);

  useEffect(() => {
    let disposed = false;
    loadSiteData()
      .then((loaded) => {
        if (
          disposed ||
          !rootRef.current ||
          !baseRef.current ||
          !overlayRef.current ||
          !namesRef.current
        )
          return;
        controllerRef.current = new MapController(
          rootRef.current,
          baseRef.current,
          overlayRef.current,
          namesRef.current,
          loaded,
          {
            choice: setChoice,
            view: (view, viewport) => setSeen({ view, viewport }),
            // A tap on the map while the pill's card is open closes the card and does nothing else.
            tap: () => {
              if (!legendOpenRef.current) return false;
              legendOpenRef.current = false;
              if (focusInLegendAtPress.current) stripRef.current?.focus();
              setLegendOpen(false);
              return true;
            },
          },
        );
        setData(loaded);
      })
      .catch((error: unknown) => {
        console.error(error);
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
  }, []);

  // Esc closes the pill's legend card (ruling 2), and only that: caught before the map's own Esc,
  // which clears the selection. On the desktop the card is not the pill's, so Esc is left alone.
  // 4.2f, ruling 5: a close with the focus inside the card hands the focus to the strip. A press on
  // the map moves the focus before the tap is known, so where it was is noted at the press.
  useEffect(() => {
    if (!legendOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || window.innerWidth >= DESKTOP_FROM) return;
      e.stopPropagation();
      e.preventDefault();
      if (focusInLegend()) stripRef.current?.focus();
      setLegendOpen(false);
    };
    const onPointerDown = () => {
      focusInLegendAtPress.current = focusInLegend();
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [legendOpen]);

  // The pill's card is the compact and phone layouts' own: crossing into the desktop layout closes it,
  // so it does not open by itself on the way back. Any crossing closes it: a quick crossing there and
  // back can deliver both change events after the second, when `matches` already reads false.
  useEffect(() => {
    const desktop = window.matchMedia(`(min-width: ${DESKTOP_FROM}px)`);
    const onChange = () => setLegendOpen(false);
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  const change = useCallback(
    (next: LayerChoice) => controllerRef.current?.setChoice(next),
    [],
  );
  const chooseLayer = useCallback((layer: LayerId) => {
    const c = controllerRef.current;
    if (c) c.setChoice({ ...c.choice, layer });
  }, []);
  const zoom = useCallback(
    (factor: number) => controllerRef.current?.zoomButton(factor),
    [],
  );
  const closeLegend = useCallback(() => {
    setLegendOpen(false);
    stripRef.current?.focus();
  }, []);
  const layer = choice?.layer ?? null;

  return (
    <div className="grid h-full w-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] min-[900px]:grid-rows-[52px_minmax(0,1fr)] min-[1280px]:grid-cols-[172px_minmax(0,1fr)]">
      <TopBar className="col-start-1 row-start-1 self-start min-[900px]:col-span-full min-[900px]:self-stretch" />
      <LayerRail
        layer={layer}
        onChoose={chooseLayer}
        className="hidden min-[1280px]:col-start-1 min-[1280px]:row-start-2 min-[1280px]:flex"
      />
      <main className="relative col-start-1 row-start-1 overflow-hidden min-[900px]:row-start-2 min-[1280px]:col-start-2">
        <div
          ref={rootRef}
          data-testid="map"
          className="absolute inset-0 touch-none overflow-hidden bg-sea select-none"
        >
          {failed ? (
            <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-panel">
              The map&rsquo;s data could not be loaded.
            </p>
          ) : (
            <>
              <canvas
                ref={baseRef}
                role="img"
                aria-label={CANVAS_NAME}
                className="absolute top-0 left-0 origin-top-left will-change-transform"
              />
              <canvas
                ref={overlayRef}
                aria-hidden="true"
                className="absolute top-0 left-0"
              />
              <canvas
                ref={namesRef}
                aria-hidden="true"
                data-testid="names"
                className="absolute top-0 left-0 origin-top-left will-change-transform"
              />
            </>
          )}
        </div>
        <LayerChips
          layer={layer}
          onChoose={chooseLayer}
          className="top-[56px] min-[900px]:top-[10px] min-[1280px]:hidden"
        />
        {data && choice && (
          <>
            <Legend
              id={LEGEND_ID}
              data={data}
              choice={choice}
              seen={seen}
              onChange={change}
              onClose={closeLegend}
              className={`${legendOpen ? "flex" : "hidden"} flex-col right-[10px] bottom-[58px] left-[10px] z-20 min-[900px]:right-auto min-[900px]:bottom-[62px] min-[900px]:left-[14px] min-[900px]:w-[318px] min-[1280px]:bottom-[14px] min-[1280px]:block`}
            />
            <Pill
              data={data}
              choice={choice}
              seen={seen}
              open={legendOpen}
              legendId={LEGEND_ID}
              stripRef={stripRef}
              onToggle={() => setLegendOpen((o) => !o)}
              className="right-[10px] bottom-[8px] left-[10px] min-[900px]:right-[62px] min-[900px]:bottom-[14px] min-[900px]:left-[14px] min-[1280px]:hidden"
            />
          </>
        )}
        <ZoomButtons onZoom={zoom} className="hidden min-[900px]:flex" />
      </main>
    </div>
  );
}
