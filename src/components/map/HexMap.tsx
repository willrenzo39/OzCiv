"use client";

// The map (sessions 4.2b and 4.2c): the base canvas, the overlay canvas, then the names canvas on
// top (so the selection outline sits under the names), inside the root element that
// carries the data attributes of shared ruling 6. It fetches the nine site files when it mounts
// (shared ruling 2); if they fail, its place shows one plain sentence.
import { useEffect, useRef, useState } from "react";
import { loadSiteData } from "../../lib/data";
import { MapController } from "./controller";

export default function HexMap() {
  const rootRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const namesRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let controller: MapController | null = null;
    loadSiteData()
      .then((data) => {
        if (
          disposed ||
          !rootRef.current ||
          !baseRef.current ||
          !overlayRef.current ||
          !namesRef.current
        )
          return;
        controller = new MapController(
          rootRef.current,
          baseRef.current,
          overlayRef.current,
          namesRef.current,
          data,
        );
      })
      .catch((error: unknown) => {
        console.error(error);
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      controller?.destroy();
    };
  }, []);

  return (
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
  );
}
