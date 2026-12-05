import { earlyScript } from "../../lib/data";
import HexMap, { type BuiltRegion } from "./HexMap";

// 6.3a-2, ruling 1 (in place of 6.1d's ruling 7): the first stage is asked for by an inline script
// as the page is parsed, before the site's script has loaded; the first stage takes the requests up
// (ruling 2). Safari does not hand a preload to a later fetch, so a preload would be asked for twice.
// The text is built from FIRST_STAGE alone and holds nothing a visitor supplies; it is the site's
// one use of raw HTML, ruled in the ticket. Next's `Script` cannot place it: `beforeInteractive`
// belongs to the root layout (every page), and `afterInteractive` runs after the page's script.
const EARLY_SCRIPT = earlyScript();

// Session 4.2b, ruling 1: a map page is the map filling the window on `sea`, and nothing else. `/`
// and every region page (5.2c, ruling 1) are one; a region page hands the map its region as built.
export function MapPage({ initial }: { initial?: BuiltRegion }) {
  return (
    // The app's own box: the phone's sheet heights are shares of it (5.1c, ruling 1). `data-map-page`
    // keeps the page from scrolling (globals.css; 5.2b, ruling 1).
    <div
      data-testid="app"
      data-map-page=""
      className="relative h-dvh w-full overflow-hidden"
    >
      <script dangerouslySetInnerHTML={{ __html: EARLY_SCRIPT }} />
      <HexMap initial={initial} />
    </div>
  );
}
