import HexMap from "../components/map/HexMap";

// Session 4.2b, ruling 1: `/` is the map filling the window on `sea`, and nothing else.
export default function Home() {
  return (
    // The app's own box: the phone's sheet heights are shares of it (5.1c, ruling 1). `data-map-page`
    // keeps the page from scrolling (globals.css; 5.2b, ruling 1).
    <div
      data-testid="app"
      data-map-page=""
      className="relative h-dvh w-full overflow-hidden"
    >
      <HexMap />
    </div>
  );
}
