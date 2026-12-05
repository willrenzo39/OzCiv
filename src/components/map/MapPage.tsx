import { preload } from "react-dom";
import { FIRST_STAGE } from "../../lib/data";
import HexMap, { type BuiltRegion } from "./HexMap";

// Session 4.2b, ruling 1: a map page is the map filling the window on `sea`, and nothing else. `/`
// and every region page (5.2c, ruling 1) are one; a region page hands the map its region as built.
export function MapPage({ initial }: { initial?: BuiltRegion }) {
  // 6.1d, ruling 7: the first stage comes down beside the script, for the fetches HexMap makes
  // (same mode and credentials, so the browser uses what it preloaded). The rest is not preloaded.
  for (const name of FIRST_STAGE)
    preload(`/data/${name}.v1.json`, { as: "fetch", crossOrigin: "anonymous" });
  return (
    // The app's own box: the phone's sheet heights are shares of it (5.1c, ruling 1). `data-map-page`
    // keeps the page from scrolling (globals.css; 5.2b, ruling 1).
    <div
      data-testid="app"
      data-map-page=""
      className="relative h-dvh w-full overflow-hidden"
    >
      <HexMap initial={initial} />
    </div>
  );
}
