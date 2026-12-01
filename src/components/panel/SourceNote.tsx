// A source note (PHASES 5.1a, ruling 5; DESIGN.md §5.3): on a `track` ground with a 3 px `accent`
// edge at its left. Its link words are plain text until 5.2a makes them a link into Receipts.
import type { SourceNote as Note } from "../../lib/panel";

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
  return (
    <div
      id={id}
      data-testid={testId}
      className={`border-l-[3px] border-accent bg-track px-2 py-1.5 text-[11px] leading-[1.35] ${className}`}
    >
      {note.sources.map((s) => (
        <p key={s}>{s}</p>
      ))}
      {note.table && <p>{note.table}</p>}
      {note.counted && <p>{note.counted}</p>}
      <p className="mt-0.5">{note.link}</p>
    </div>
  );
}
