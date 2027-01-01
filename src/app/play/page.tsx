// The playable game (GAME.md §8), on its own page: none of it is in the map's first load. Nothing
// links here yet and it is not in the sitemap; the way in is G7's (GAME-TICKETS.md).
import type { Metadata } from "next";
import { PlayPage } from "../../components/game/PlayPage";
import { SiteFrame } from "../../components/site/SiteFrame";

export const metadata: Metadata = { title: "Game | OzCiv" };

export default function Play() {
  return (
    <SiteFrame page={null}>
      <PlayPage />
    </SiteFrame>
  );
}
