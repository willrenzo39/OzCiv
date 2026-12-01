import HexMap from "../components/map/HexMap";

// Session 4.2b, ruling 1: `/` is the map filling the window on `sea`, and nothing else.
export default function Home() {
  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <HexMap />
    </div>
  );
}
