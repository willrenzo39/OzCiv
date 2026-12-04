// A source note (PHASES 5.1a, ruling 5; DESIGN.md §5.3): on a `track` ground with a 3 px `accent`
// edge at its left. Its link words open the Receipts drawer at the note's first source (5.2a, ruling 3).
import { useContext } from "react";
import type { SourceNote as Note } from "../../lib/panel";
import { ReceiptsContext, TALL_LINK } from "../sources/context";

export function SourceNote({
  note,
  id,
  className = "",
  testId,
}: {
  note: Note;
  id?: string;
  className?: string;
  testId?: string;
}) {
  const openReceipts = useContext(ReceiptsContext);
  return (
    <div
      id={id}
      data-testid={testId}
      className={`border-l-[3px] border-accent bg-track px-2 py-1.5 text-[11px] leading-[1.35] ${className}`}
    >
      {/* 5.3a, ruling 2: each figure's name and period first, in bold. */}
      {note.figures.map((f) => (
        <p key={f} className="font-bold">
          {f}
        </p>
      ))}
      {note.sources.map((s) => (
        <p key={s}>{s}</p>
      ))}
      {note.table && <p>{note.table}</p>}
      {note.counted && <p>{note.counted}</p>}
      <p className="mt-0.5">
        <button
          type="button"
          onClick={(e) =>
            openReceipts(
              { tab: "sources", sourceId: note.sourceId },
              e.currentTarget,
            )
          }
          className={TALL_LINK}
        >
          {note.link}
        </button>
      </p>
    </div>
  );
}
