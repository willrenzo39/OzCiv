"use client";

// The map (sessions 4.2b to 4.2d): the layer rail at the left, and beside it the map element with
// its three canvases (base, overlay, then names on top, so the selection outline sits under the
// names) and, over it, the legend card. The map element carries the data attributes of shared
// ruling 6. It fetches the nine site files when it mounts (shared ruling 2); if they fail, its
// place shows one plain sentence. Until 4.2e this desktop layout is shown at every width.
import { useCallback, useEffect, useRef, useState } from "react";
import { loadSiteData, type SiteData } from "../../lib/data";
import type { LayerChoice, LayerId } from "../../lib/layers";
import type { View, Viewport } from "../../lib/view";
import { MapController } from "./controller";
import { LayerRail } from "./LayerRail";
import { Legend } from "./Legend";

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

  const change = useCallback(
    (next: LayerChoice) => controllerRef.current?.setChoice(next),
    [],
  );
  const chooseLayer = useCallback((layer: LayerId) => {
    const c = controllerRef.current;
    if (c) c.setChoice({ ...c.choice, layer });
  }, []);

  return (
    <div className="grid h-full w-full grid-cols-[172px_minmax(0,1fr)]">
      <LayerRail layer={choice?.layer ?? null} onChoose={chooseLayer} />
      <div className="relative overflow-hidden">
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
                className="absolute top-0 left-0 origin-top-left will-change-transform"
              />
              <canvas ref={overlayRef} className="absolute top-0 left-0" />
              <canvas
                ref={namesRef}
                data-testid="names"
                className="absolute top-0 left-0 origin-top-left will-change-transform"
              />
            </>
          )}
        </div>
        {data && choice && (
          <Legend data={data} choice={choice} seen={seen} onChange={change} />
        )}
      </div>
    </div>
  );
}
