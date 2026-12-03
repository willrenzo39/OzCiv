// Share and Copy link, and the share notice where they answer (PHASES 5.2c, ruling 3). Copy link
// copies the address as it stands and the notice says "Link copied" for 2 s. Where the browser will
// not copy (a page that is not secure has no clipboard), the notice holds the address in a
// read-only field, selected, with a Close button, and stays until that button, `Esc` or a press
// outside it. Share opens the browser's own share sheet where there is one, else copies.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

export type Notice = { kind: "copied" } | { kind: "field"; address: string };

/** How long "Link copied" shows. */
export const COPIED_MS = 2000;

/**
 * The notice's state and the two actions. Call it before the page's other `Esc` listeners are
 * added: its own is the first rung of shared ruling 8 while the field shows, and stops the rest.
 * `fallbackFocus` takes the focus when the control that opened the notice is no longer shown.
 */
export function useShareNotice(fallbackFocus: () => void) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const noticeRef = useRef<Notice | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  /** Whether the field's notice was put away by the last press, for the map's tap. */
  const fieldAtPress = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallback = useRef(fallbackFocus);
  useEffect(() => {
    fallback.current = fallbackFocus;
  }, [fallbackFocus]);

  const show = useCallback((next: Notice | null) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    noticeRef.current = next;
    setNotice(next);
    if (next?.kind === "copied")
      timer.current = setTimeout(() => {
        timer.current = null;
        noticeRef.current = null;
        setNotice(null);
      }, COPIED_MS);
  }, []);

  /** Puts the notice away; by its button or `Esc` the focus goes back to what opened it. */
  const close = useCallback(
    (refocus: boolean) => {
      show(null);
      if (!refocus) return;
      const el = opener.current;
      if (el?.isConnected && el.getClientRects().length > 0) el.focus();
      else fallback.current();
    },
    [show],
  );

  const copy = useCallback(
    (from: HTMLElement | null) => {
      opener.current = from;
      const address = window.location.href;
      const field = () => show({ kind: "field", address });
      const clipboard = window.isSecureContext
        ? navigator.clipboard
        : undefined;
      if (typeof clipboard?.writeText !== "function") return field();
      clipboard.writeText(address).then(() => show({ kind: "copied" }), field);
    },
    [show],
  );

  const share = useCallback(
    (from: HTMLElement | null) => {
      if (typeof navigator.share !== "function") return copy(from);
      opener.current = from;
      navigator
        .share({ title: document.title, url: window.location.href })
        .catch((error: unknown) => {
          // Closing the share sheet is not a failure; anything else falls back to copying.
          if ((error as { name?: string } | null)?.name !== "AbortError")
            copy(from);
        });
    },
    [copy],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || noticeRef.current?.kind !== "field") return;
      e.stopImmediatePropagation();
      e.preventDefault();
      close(true);
    };
    const onPointerDown = (e: PointerEvent) => {
      const outside =
        noticeRef.current?.kind === "field" &&
        !boxRef.current?.contains(e.target as Node | null);
      fieldAtPress.current = outside;
      if (outside) close(false);
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [close]);

  return { notice, boxRef, fieldAtPress, copy, share, close };
}

/**
 * The share notice: a `panel` card with a 2 px `ink` edge and the cards' shadow, centred under the
 * top bar, above everything but the Receipts drawer. "Link copied" takes no press. The `status` box
 * stays in the page, empty and without a size, so a screen reader hears what comes into it.
 */
export function ShareNotice({
  notice,
  boxRef,
  onClose,
}: {
  notice: Notice | null;
  boxRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
}) {
  const fieldRef = useRef<HTMLInputElement>(null);
  const field = notice?.kind === "field";
  useEffect(() => {
    if (!field) return;
    fieldRef.current?.focus();
    fieldRef.current?.select();
  }, [field, notice]);
  if (!notice)
    return (
      <div
        ref={boxRef}
        role="status"
        data-testid="share-notice"
        className="fixed"
      />
    );
  return (
    <div
      ref={boxRef}
      role="status"
      data-testid="share-notice"
      className={`fixed top-[56px] left-1/2 z-[45] w-max max-w-[calc(100vw-20px)] -translate-x-1/2 rounded-[3px] border-2 border-ink bg-panel text-[14px] text-ink shadow-[var(--shadow-card)] min-[900px]:top-[62px] ${field ? "py-1.5 pr-1.5 pl-3" : "pointer-events-none px-3.5 py-2"}`}
    >
      {notice.kind === "copied" ? (
        "Link copied"
      ) : (
        <div className="flex items-center gap-2">
          <label className="flex min-w-0 items-center gap-2">
            <span className="flex-none">Copy this address:</span>
            <input
              ref={fieldRef}
              readOnly
              value={notice.address}
              className="w-[min(320px,calc(100vw-210px))] min-w-0 rounded-[3px] border border-rule bg-transparent px-1.5 py-1 text-[13px]"
            />
          </label>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-9 flex-none cursor-pointer items-center justify-center text-ink"
          >
            <svg
              viewBox="0 0 12 12"
              aria-hidden="true"
              className="size-[12px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M1 1l10 10M11 1L1 11" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
