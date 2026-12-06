"use client";

// The map (sessions 4.2b to 4.2e) in the three layouts of DESIGN.md §8, chosen by the window's
// width alone (4.2e, ruling 1; the widths are layout.ts's): the top bar; on the desktop the layer
// rail at the left and the legend card over the map; in the compact and phone layouts the chips and
// the pill over the map instead, the pill's strip opening the same legend card above it; the zoom
// buttons except on a phone. The map element holds three canvases (base, overlay, then names on
// top, so the selection outline sits under the names) and carries the data attributes of shared
// ruling 6. It fetches the site files in two stages (6.1d, rulings 4 to 6): the first stage when it
// mounts, from which the map's first frame and the pill are drawn, then the rest once that frame is
// on screen, when the map wakes; if any file fails, its place shows one plain sentence (ruling 8).
// While a region is selected the panel shows (5.1b): at the right from 900 px and in a sideways
// window, else as the phone's sheet (5.1c), whose height this page keeps and tells the controller
// each time it settles. On a region page (5.2c, ruling 1) the first render
// uses the props alone, on the server and in the browser: the panel shows the region's model as
// built, with the sheet at half, until the site files are in and the browser's own model takes over.
// 6.3a-6: the intro line over the map while no region is selected, until it is put away; Whole map
// whenever the address names a region or a view; the top bar's wordmark does what Whole map does.
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import { compareModel } from "../../lib/compare";
import {
  loadFirstStage,
  loadRest,
  type FirstStage,
  type SiteData,
} from "../../lib/data";
import type { LayerChoice, LayerId } from "../../lib/layers";
import { panelModel, type PanelModel } from "../../lib/panel";
import { homeTitle, regionTitle } from "../../lib/share";
import { sourcesParam } from "../../lib/urlstate";
import type { View, Viewport } from "../../lib/view";
import { NOTICE, Panel } from "../panel/Panel";
import { ReceiptsContext, type ReceiptsTarget } from "../sources/context";
import { ReceiptsGuard } from "../sources/Guard";
import { MapController } from "./controller";
import { IntroLine, WholeMapLink } from "./FirstMinute";
import { LayerChips } from "./LayerChips";
import { LayerRail } from "./LayerRail";
import { MOTION } from "../../lib/tokens";
import {
  DESKTOP_FROM,
  SHEET_QUERY,
  type Arrangement,
  type SheetHeight,
} from "./layout";
import { Legend } from "./Legend";
import { Menu, TopLinks } from "./Menu";
import { Pill } from "./Pill";
import { Search, type SearchHandle } from "./Search";
import { ShareNotice, useShareNotice } from "./ShareNotice";
import { TopBar } from "./TopBar";
import { ZoomButtons } from "./ZoomButtons";

const LEGEND_ID = "legend";

type ReceiptsComponent = typeof import("../sources/Receipts").default;

/** The drawer's code while it is asked for or once it has come; null after a failed load. */
let receiptsCode: Promise<ReceiptsComponent> | null = null;

/**
 * PHASES 5.2a, ruling 1: the Receipts drawer's code comes when it is first opened. 5.3b, ruling 3:
 * a failed load is not remembered, so the next press asks for it again.
 */
function loadReceipts(): Promise<ReceiptsComponent> {
  receiptsCode ??= import("../sources/Receipts").then(
    (m) => m.default,
    (error: unknown) => {
      receiptsCode = null;
      throw error;
    },
  );
  return receiptsCode;
}

/**
 * 5.1c, ruling 13: whether the panel is a sheet, from the one media query the CSS also uses (and
 * the controller, for the bands), so the CSS, `data-sheet` and the bands never disagree.
 */
function subscribeSheet(onChange: () => void) {
  const query = window.matchMedia(SHEET_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const sheetNow = () => window.matchMedia(SHEET_QUERY).matches;
const sheetOnServer = () => false;

/** False on the server and in the browser's first pass (hydration), true after it. */
const subscribeNothing = () => () => {};
const hydratedNow = () => true;
const hydratedOnServer = () => false;

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Whether an element takes typed text, where `/` is a character and not the search key. */
function isTextField(el: Element | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable || el.tagName === "TEXTAREA") return true;
  if (el.tagName !== "INPUT") return false;
  const type = (el as HTMLInputElement).type;
  return !/^(button|checkbox|radio|range|color|file|image|reset|submit)$/.test(
    type,
  );
}

/** Whether the focus is inside the legend card. */
function focusInLegend(): boolean {
  return !!document.getElementById(LEGEND_ID)?.contains(document.activeElement);
}
const CANVAS_NAME =
  "Map of Australia in hexes. Use search or the table of all regions to read it without the map.";

/** What a region page hands the map as built (5.2c, ruling 1): the region's code and its model. */
export type BuiltRegion = { code: string; model: PanelModel };

export default function HexMap({ initial }: { initial?: BuiltRegion }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const namesRef = useRef<HTMLCanvasElement>(null);
  /** The map's controller once the map is awake: every control calls through it (6.1d, ruling 5). */
  const controllerRef = useRef<MapController | null>(null);
  /** The controller from the first stage on, awake or not. */
  const madeRef = useRef<MapController | null>(null);
  /** Whether the page is still mounted, for the rest's answer. */
  const liveRef = useRef(false);
  /** 6.1d, ruling 6: the rest is asked for once a page load. */
  const restAsked = useRef(false);
  const [failed, setFailed] = useState(false);
  /**
   * 6.3a-6, ruling 3: whether the intro line has been put away, until the page is next loaded (its
   * close button, or the visitor's first selection while it shows). Nothing is stored.
   */
  const [introAway, setIntroAway] = useState(false);
  /**
   * Ruling 4: whether the address names a region or carries `v`, as the controller judges it when it
   * writes the address. A region page names one from the first paint.
   */
  const [addressNamed, setAddressNamed] = useState(initial !== undefined);
  /** Whether the intro line shows now, for the controller's listener, which is made once. */
  const introShownRef = useRef(false);
  /** The first stage (6.1d, ruling 4): the map and the pill are drawn from it. */
  const [first, setFirst] = useState<FirstStage | null>(null);
  /** All nine site files, once the rest is in. */
  const [data, setData] = useState<SiteData | null>(null);
  const [choice, setChoice] = useState<LayerChoice | null>(null);
  const [seen, setSeen] = useState<{ view: View; viewport: Viewport } | null>(
    null,
  );
  /** Whether the pill's legend card is open (compact and phone layouts). */
  const [legendOpen, setLegendOpen] = useState(false);
  /** The same, for the controller's listener, which is made once (4.2f, ruling 1). */
  const legendOpenRef = useRef(false);
  const stripRef = useRef<HTMLButtonElement>(null);
  /** Whether the focus was inside the card when the last pointer went down. */
  const focusInLegendAtPress = useRef(false);
  /** The selected region's index, or −1 (5.1b, ruling 1: the controller tells the page). */
  const [selected, setSelected] = useState(-1);
  const panelRef = useRef<HTMLElement>(null);
  /** When the last press on the map went down, for the panel's double-click rule (5.1b, ruling 1). */
  const mapPressedAt = useRef(-Infinity);
  const mainRef = useRef<HTMLElement>(null);
  /** 5.1d: the search field's list, and whether it was open when the last pointer went down. */
  const searchRef = useRef<SearchHandle>(null);
  const searchOpenAtPress = useRef(false);
  /**
   * 5.1d, ruling 4: after a result, the focus goes to the region's name once the panel shows it,
   * once (a later selection by a click or an arrow key leaves the focus where it is). The counter
   * makes the effect run again when the region chosen is the one already shown.
   */
  const [focusName, setFocusName] = useState(0);
  /** Which name a result sends the focus to: A's in the panel, or B's in the compare view (5.1e). */
  const focusPending = useRef<"a" | "b" | null>(null);
  /** 5.1e: whether the visitor is picking a second tile, and B's index or −1 (the controller tells). */
  const [picking, setPicking] = useState(false);
  const [compare, setCompare] = useState(-1);
  /** The same, for the listener, which is made once. */
  const pairRef = useRef({ picking: false, compare: -1 });
  /** Whether the focus was inside the panel when picking or B last changed. */
  const focusInPanelAtPair = useRef(false);
  /** 5.2a: the Receipts drawer's tab while it is open, else null, and the control that opened it. */
  const [receipts, setReceipts] = useState<ReceiptsTarget | null>(null);
  /** The drawer's code once it has come (5.3b, ruling 3). */
  const [Receipts, setReceiptsCode] = useState<ReceiptsComponent | null>(null);
  const receiptsOpener = useRef<HTMLElement | null>(null);
  /** 5.2b, ruling 4: whether the menu is open, and whether it was when the last pointer went down. */
  const [menuOpen, setMenuOpen] = useState(false);
  const menuOpenRef = useRef(false);
  const menuOpenAtPress = useRef(false);
  const menuBoxRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const arrangement: Arrangement = useSyncExternalStore(
    subscribeSheet,
    sheetNow,
    sheetOnServer,
  )
    ? "sheet"
    : "side";
  /** The sheet's height (5.1c, ruling 1); the controller is told it each time the sheet settles. */
  const [sheet, setSheet] = useState<SheetHeight>("half");
  /** Whether a region was selected, for the listener, which is made once. */
  const selectedRef = useRef(-1);
  /**
   * 5.2c, ruling 1: a region page's first render, the same on the server and in the browser's first
   * pass, at every width: the panel as built, with the sheet at half and "Why this badge" open.
   */
  const hydrated = useSyncExternalStore(
    subscribeNothing,
    hydratedNow,
    hydratedOnServer,
  );
  const built = !hydrated && initial !== undefined;
  // 5.2c, ruling 3: Share and Copy link answer in the share notice. Its `Esc` listener is added
  // before the page's others, so it is the first rung while the notice's field shows.
  const shareNotice = useShareNotice(() => rootRef.current?.focus());
  const noticeFieldAtPress = shareNotice.fieldAtPress;
  const closeShareNotice = shareNotice.close;
  // 5.1c, ruling 2: a window that comes to show the sheet shows it at half. (The controller does the
  // same for the bands.) 5.3c, ruling 4: the panel is mounted afresh (`panelKey`) on a real change
  // of arrangement only. The first pass's arrangement is the server's (the panel at the right); the
  // change from it to the window's own, when the script takes over, keeps the panel of the page.
  const [arranged, setArranged] = useState({
    value: arrangement,
    real: hydrated,
  });
  const [panelKey, setPanelKey] = useState(0);
  if (arranged.value !== arrangement || arranged.real !== hydrated) {
    if (arranged.value !== arrangement) {
      if (arranged.real) setPanelKey((k) => k + 1);
      if (arrangement === "sheet") setSheet("half");
    }
    setArranged({ value: arrangement, real: hydrated });
  }

  useEffect(() => {
    legendOpenRef.current = legendOpen;
  }, [legendOpen]);
  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  const closeReceipts = useCallback(() => {
    const opener = receiptsOpener.current;
    receiptsOpener.current = null;
    setReceipts(null);
    if (opener?.isConnected && opener.getClientRects().length > 0)
      opener.focus();
    else rootRef.current?.focus();
  }, []);
  /** The Receipts drawer's tab, for a failed load (6.1d, ruling 8). */
  const receiptsRef = useRef<ReceiptsTarget | null>(null);
  useEffect(() => {
    receiptsRef.current = receipts;
  }, [receipts]);
  // 6.1d, ruling 8: if any of the ten files fails, at either stage, the page is the failed page: the
  // map's controller goes first, and a drawer waiting to open is cancelled as Esc cancels it, so its
  // key guard comes off. 6.3a-2, ruling 5: the drawer is closed whether or not the ref has caught up;
  // when the map's start throws in the callback that opened it for `sources`, the ref is still null.
  const failLoad = useCallback(
    (error: unknown) => {
      console.error(error);
      madeRef.current?.destroy();
      madeRef.current = null;
      controllerRef.current = null;
      if (receiptsRef.current) closeReceipts();
      else setReceipts(null);
      setFailed(true);
    },
    [closeReceipts],
  );

  useEffect(() => {
    let disposed = false;
    let controller: MapController | null = null;
    liveRef.current = true;
    // 6.1d, ruling 5: the sign that the script has run.
    if (rootRef.current) rootRef.current.dataset.mounted = "true";
    loadFirstStage()
      .then((stage) => {
        if (
          disposed ||
          !rootRef.current ||
          !baseRef.current ||
          !overlayRef.current ||
          !namesRef.current
        )
          return;
        // 5.2a, ruling 6: `sources` is read on load, before the controller writes the address,
        // which drops it.
        const tab = sourcesParam(window.location.search);
        if (tab) setReceipts({ tab });
        // 6.1d, ruling 5: the first frame is drawn now; the map answers once it is woken.
        controller = new MapController(
          rootRef.current,
          baseRef.current,
          overlayRef.current,
          namesRef.current,
          stage,
          {
            choice: setChoice,
            view: (view, viewport) => setSeen({ view, viewport }),
            // 5.1b, ruling 1: closing with the focus inside the panel (its Close button, or Esc)
            // hands the focus to the map element. Asked while the panel is still in the page.
            select: (index) => {
              if (
                index < 0 &&
                panelRef.current?.contains(document.activeElement)
              )
                rootRef.current?.focus();
              // 5.1c, ruling 2: the sheet opens at half; another tile keeps the height it has.
              if (index >= 0 && selectedRef.current < 0) setSheet("half");
              // 6.3a-6, ruling 3: a selection the visitor makes while the intro line shows (the map
              // is awake: a press, a result, an arrow key) puts it away; the address read on load,
              // and a selection beside the open panel, do not.
              if (index >= 0 && controllerRef.current && introShownRef.current)
                setIntroAway(true);
              selectedRef.current = index;
              setSelected(index);
            },
            // 5.1e, ruling 2: on a phone the sheet goes to the peek for picking, and back to half
            // when picking ends or B is chosen (in a sideways window there is no sheet, and the
            // height kept here shows nowhere).
            compare: (nowPicking, b) => {
              const was = pairRef.current;
              // As 5.1b, ruling 1, for the panel: when the element with the focus goes with the
              // view it was in (B's name, a row, Cancel), the focus goes to the map element.
              focusInPanelAtPair.current = !!panelRef.current?.contains(
                document.activeElement,
              );
              pairRef.current = { picking: nowPicking, compare: b };
              if (nowPicking) setSheet("peek");
              else if (was.picking || (b >= 0 && b !== was.compare))
                setSheet("half");
              setPicking(nowPicking);
              setCompare(b);
            },
            // A tap on the map while the pill's card, the search list or the menu is open closes
            // it and does nothing else; one tap closes all of them (4.2f, ruling 1; 5.1d, ruling 8;
            // 5.2b, ruling 4: the menu itself closed when the press went down).
            tap: () => {
              let used = false;
              // 5.2c, ruling 3: the notice with the field went at the press.
              if (noticeFieldAtPress.current) {
                noticeFieldAtPress.current = false;
                used = true;
              }
              if (menuOpenAtPress.current) {
                menuOpenAtPress.current = false;
                used = true;
              }
              if (searchOpenAtPress.current) {
                searchOpenAtPress.current = false;
                searchRef.current?.close();
                used = true;
              }
              if (legendOpenRef.current) {
                legendOpenRef.current = false;
                if (focusInLegendAtPress.current) stripRef.current?.focus();
                setLegendOpen(false);
                used = true;
              }
              return used;
            },
            address: setAddressNamed,
          },
        );
        madeRef.current = controller;
        setFirst(stage);
      })
      .catch((error: unknown) => {
        if (!disposed) failLoad(error);
      });
    return () => {
      disposed = true;
      liveRef.current = false;
      // 6.1d, ruling 5: leaving between the stages leaves no frame loop or resize observer behind.
      controller?.destroy();
      madeRef.current = null;
      controllerRef.current = null;
    };
    // A ref and a stable callback: the effect still runs once.
  }, [noticeFieldAtPress, failLoad]);

  // 6.1d, ruling 6: once the page holds the first stage, the choice and the first frame's view, the
  // rest is asked for after two animation frames and a zero timeout, so it does not race the first
  // paint. Once a page load; a tab in the background asks when it is shown.
  useEffect(() => {
    if (!first || !choice || !seen || restAsked.current) return;
    restAsked.current = true;
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        setTimeout(() => {
          if (!liveRef.current) return;
          loadRest(first).then(
            (all) => {
              if (liveRef.current) setData(all);
            },
            (error: unknown) => {
              if (liveRef.current) failLoad(error);
            },
          );
        }, 0),
      ),
    );
  }, [first, choice, seen, failLoad]);

  // Esc closes the pill's legend card (ruling 2), and only that: caught before the map's own Esc,
  // which clears the selection. On the desktop the card is not the pill's, so Esc is left alone.
  // 4.2f, ruling 5: a close with the focus inside the card hands the focus to the strip. A press on
  // the map moves the focus before the tap is known, so where it was is noted at the press.
  useEffect(() => {
    if (!legendOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || window.innerWidth >= DESKTOP_FROM) return;
      e.stopPropagation();
      e.preventDefault();
      if (focusInLegend()) stripRef.current?.focus();
      setLegendOpen(false);
    };
    const onPointerDown = () => {
      focusInLegendAtPress.current = focusInLegend();
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [legendOpen]);

  // 5.1d, ruling 8: whether the search list was open when a pointer went down, for the map's tap
  // (the press moves the focus, and the list closes with it, before the tap is known). Ruling 6:
  // `/` puts the focus in the search field and selects its text, unless the focus is in a text field.
  useEffect(() => {
    const onPointerDown = () => {
      searchOpenAtPress.current = searchRef.current?.open() ?? false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTextField(document.activeElement)) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // 5.2b, ruling 4: a press outside the menu closes it (on the map the tap is then used up, above).
  // `Esc` closes it, after the pill's legend card and the search list (shared ruling 8), and the focus
  // goes to its button.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const outside =
        menuOpenRef.current &&
        !menuBoxRef.current?.contains(e.target as Node | null);
      menuOpenAtPress.current = outside;
      if (outside) {
        menuOpenRef.current = false;
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !menuOpenRef.current) return;
      if (legendOpenRef.current && window.innerWidth < DESKTOP_FROM) return;
      if (searchRef.current?.open()) return;
      e.stopPropagation();
      e.preventDefault();
      menuOpenRef.current = false;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, []);

  // The pill's card is the compact and phone layouts' own: crossing into the desktop layout closes it,
  // so it does not open by itself on the way back. Any crossing closes it: a quick crossing there and
  // back can deliver both change events after the second, when `matches` already reads false.
  useEffect(() => {
    const desktop = window.matchMedia(`(min-width: ${DESKTOP_FROM}px)`);
    // The menu is theirs too (5.2b, ruling 4).
    const onChange = () => {
      setLegendOpen(false);
      setMenuOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  const change = useCallback(
    (next: LayerChoice) => controllerRef.current?.setChoice(next),
    [],
  );
  const chooseLayer = useCallback((layer: LayerId) => {
    const c = controllerRef.current;
    if (c) c.setChoice({ ...c.choice, layer });
  }, []);
  const zoom = useCallback(
    (factor: number) => controllerRef.current?.zoomButton(factor),
    [],
  );
  const closeLegend = useCallback(() => {
    setLegendOpen(false);
    stripRef.current?.focus();
  }, []);
  // 5.1b, ruling 1: after the Close button the focus is on the map element, in every browser (Safari
  // does not focus a button it clicks, so the focus is not left to the listener's check).
  const closePanel = useCallback(() => {
    controllerRef.current?.selectRegion(-1);
    rootRef.current?.focus();
  }, []);
  // 5.1d, ruling 4: a result selects the region and flies the map to it; on a phone the sheet goes
  // to half, whatever height it had; the focus then goes to the region's name in the panel.
  const chooseResult = useCallback((region: number) => {
    const c = controllerRef.current;
    if (!c) return;
    // 5.1e, ruling 9: while picking or comparing a result becomes B and does not fly; the focus
    // goes to B's name in the compare view's head. A result that is A does nothing more.
    if (c.pairing) {
      if (!c.chooseCompare(region)) return;
      focusPending.current = "b";
    } else {
      c.flyTo(region);
      setSheet("half");
      focusPending.current = "a";
    }
    setFocusName((n) => n + 1);
  }, []);
  // 5.1e, rulings 2 and 3: the head's and the footer's Compare buttons.
  const toggleCompare = useCallback(
    () => controllerRef.current?.toggleCompare(),
    [],
  );
  const searchEscape = useCallback(() => rootRef.current?.focus(), []);
  // 6.3a-6, ruling 3: after the close button the focus is on the map element.
  const closeIntro = useCallback(() => {
    setIntroAway(true);
    rootRef.current?.focus();
  }, []);
  // Rulings 4 and 5: Whole map and the wordmark. Once the map is awake a press loads no page; before,
  // and with a modifier key held, the link is the browser's. If the press did something and the
  // focus was on the link pressed, the focus goes to the map element.
  const wholeMap = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
    if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.button !== 0)
      return;
    const c = controllerRef.current;
    if (!c) return;
    e.preventDefault();
    const link = e.currentTarget;
    if (c.wholeMap() && document.activeElement === link)
      rootRef.current?.focus();
  }, []);
  // 5.2a, ruling 1: opening the drawer closes the pill's legend card, the search list and (5.2b) the
  // menu; closing it gives the focus back to the control that opened it if that is still shown, else
  // to the map.
  const openReceipts = useCallback(
    (target: ReceiptsTarget, opener: HTMLElement | null) => {
      receiptsOpener.current = opener;
      setLegendOpen(false);
      menuOpenRef.current = false;
      setMenuOpen(false);
      searchRef.current?.close();
      // review (5.2c): the address's field would otherwise take the drawer's `Esc`.
      closeShareNotice(false);
      setReceipts(target);
    },
    [closeShareNotice],
  );
  // 5.3b, ruling 3: the drawer's code is asked for when the drawer is to open and has not come.
  // A failed load leaves the page as it was, with the focus on the control that was pressed.
  // Until the drawer shows: its code, and the site files it needs (review: else the key guard below
  // would come off with no drawer yet to take the keys).
  const receiptsLoading =
    receipts !== null && (Receipts === null || data === null);
  useEffect(() => {
    if (!receiptsLoading) return;
    let live = true;
    loadReceipts().then(
      (code) => {
        if (live) setReceiptsCode(() => code);
      },
      (error: unknown) => {
        if (!live) return;
        console.error(error);
        closeReceipts();
      },
    );
    return () => {
      live = false;
    };
  }, [receiptsLoading, closeReceipts]);
  // 5.3b, ruling 4: from the press until the drawer is open (its own key handlers take over in the
  // same commit that removes this one) or its load has failed, no key reaches the map or the page's
  // other handlers. Esc cancels the opening. Nothing is prevented but Esc: the browser's own keys
  // stay the browser's.
  useEffect(() => {
    if (!receiptsLoading) return;
    const onKey = (e: KeyboardEvent) => {
      e.stopImmediatePropagation();
      if (e.key !== "Escape") return;
      e.preventDefault();
      closeReceipts();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [receiptsLoading, closeReceipts]);
  const toggleMenu = useCallback(() => setMenuOpen((o) => !o), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  // 5.2b, ruling 4: the menu's "Data & Sources" opens the drawer on its first tab; closing the drawer
  // gives the focus back to the menu button.
  const menuSources = useCallback(
    () => openReceipts({ tab: "sources" }, menuButtonRef.current),
    [openReceipts],
  );
  const { share, copy, close: closeNotice } = shareNotice;
  // 5.2b, ruling 4, and 5.2c, ruling 3: the menu's "Share this map"; the focus comes back to the
  // menu's button.
  const menuShare = useCallback(() => share(menuButtonRef.current), [share]);
  const layer = choice?.layer ?? null;
  // §7, shared ruling 2: the browser works the model out from the site files it already has; until
  // they are in, a region page shows the model it was built with (5.2c, ruling 1).
  const model = useMemo(
    () =>
      data
        ? selected >= 0
          ? panelModel(data, selected)
          : null
        : (initial?.model ?? null),
    [data, selected, initial],
  );
  // 5.2c, ruling 1: the title follows the selection on every map page.
  useEffect(() => {
    if (data) document.title = model ? regionTitle(model) : homeTitle(data);
  }, [data, model]);
  // The panel shows while a region is selected, in every layout: under 900 px as the sheet, or in a
  // sideways window at the right (5.1c, ruling 13).
  const panelShown = model !== null;
  // 6.3a-6, ruling 3: the line shows while no region is selected and it has not been put away. A
  // region page's first render has no line; until the map has read the address there, it waits.
  const introShown =
    !failed &&
    !introAway &&
    selected < 0 &&
    (initial === undefined || first !== null);
  useEffect(() => {
    introShownRef.current = introShown;
  }, [introShown]);
  // 6.1d, ruling 5: the pill shows from the first stage. 6.3a-6, ruling 4: Whole map shows exactly
  // when the address names a region or carries `v`; neither on the failed page.
  const pillShown = first !== null && choice !== null && !failed;
  const wholeShown = !failed && addressNamed;
  const sheetShown = panelShown && arrangement === "sheet";
  const sideShown = panelShown && arrangement === "side";
  // 5.1e, ruling 4: the compare view's model, from the same site files.
  const pair = useMemo(
    () =>
      data && selected >= 0 && compare >= 0
        ? compareModel(data, selected, compare)
        : null,
    [data, selected, compare],
  );

  useEffect(() => {
    if (!focusInPanelAtPair.current) return;
    focusInPanelAtPair.current = false;
    const el = document.activeElement;
    if (!el || el === document.body) rootRef.current?.focus();
  }, [picking, compare]);

  useEffect(() => {
    const target = focusPending.current;
    if (!target || !model || (target === "b" && !pair)) return;
    focusPending.current = null;
    panelRef.current
      ?.querySelector<HTMLElement>(
        target === "b" ? "[data-testid=compare-b] h2" : "h2",
      )
      ?.focus({ preventScroll: true });
  }, [focusName, model, pair]);

  // 5.1c, ruling 6: the controller is told the sheet's height once it settles, not while it moves.
  // Ruling 8: when the sheet settles above the peek, the legend card closes.
  useEffect(() => {
    if (!sheetShown) return;
    const timer = setTimeout(
      () => {
        controllerRef.current?.setSheet(sheet);
        if (sheet === "peek") return;
        if (focusInLegend()) stripRef.current?.focus();
        setLegendOpen(false);
      },
      reducedMotion() ? 0 : MOTION.sheet,
    );
    return () => clearTimeout(timer);
  }, [sheet, sheetShown]);

  // 6.1d, ruling 5: the rest is in and the page has SiteData: the map answers, and the page's
  // reference to the controller, which every control calls through, is set at the same moment. A
  // sheet height chosen before then (the pill's strip, the grabber) was not told to the controller,
  // which had none to hear it, so it is told now.
  useEffect(() => {
    const controller = madeRef.current;
    if (!data || !controller || controllerRef.current === controller) return;
    if (sheetShown) controller.setSheet(sheet);
    controller.wake();
    controllerRef.current = controller;
  }, [data, sheet, sheetShown]);

  // 5.1c, ruling 4: while the grabber is dragged the sheet's top follows the finger, and so do the
  // pill and its card, with no transition; on release the sheet goes to the nearest height.
  const dragSheet = useCallback((px: number) => {
    const main = mainRef.current;
    if (!main) return;
    main.dataset.sheetDragging = "";
    main.style.setProperty("--sheet-h", `${px}px`);
  }, []);
  const endDrag = useCallback(() => {
    const main = mainRef.current;
    if (!main) return;
    delete main.dataset.sheetDragging;
    main.style.removeProperty("--sheet-h");
  }, []);
  const settleSheet = useCallback(
    (next: SheetHeight) => {
      endDrag();
      setSheet(next);
    },
    [endDrag],
  );
  // A drag cut short by the sheet going away (a close, Esc, the phone turned) leaves nothing behind.
  useEffect(() => endDrag, [sheetShown, arrangement, endDrag]);
  // Ruling 8: opening the legend card while the sheet is at half or at full puts it at the peek.
  const toggleLegend = () => {
    if (!legendOpen && sheetShown && sheet !== "peek") setSheet("peek");
    setLegendOpen((o) => !o);
  };

  return (
    <ReceiptsContext value={openReceipts}>
      <div className="grid h-full w-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] min-[900px]:grid-rows-[52px_minmax(0,1fr)] min-[1280px]:grid-cols-[172px_minmax(0,1fr)]">
        <TopBar
          onHome={wholeMap}
          className="col-start-1 row-start-1 self-start min-[900px]:col-span-full min-[900px]:self-stretch"
        >
          <Search
            data={data}
            onChoose={chooseResult}
            onEmptyEscape={searchEscape}
            handle={searchRef}
          />
          <TopLinks onShare={share} />
          <Menu
            open={menuOpen}
            onToggle={toggleMenu}
            onChoose={closeMenu}
            onSources={menuSources}
            onShare={menuShare}
            boxRef={menuBoxRef}
            buttonRef={menuButtonRef}
          />
        </TopBar>
        <LayerRail
          layer={layer}
          onChoose={chooseLayer}
          className="hidden min-[1280px]:col-start-1 min-[1280px]:row-start-2 min-[1280px]:flex"
        />
        {/* 5.1c: `data-sheet` here sets `--sheet-h`, the sheet's height in CSS (globals.css), which
          the pill and its legend card are placed from. */}
        <main
          ref={mainRef}
          data-sheet={built ? "half" : sheetShown ? sheet : undefined}
          className="sheet-host relative col-start-1 row-start-1 overflow-hidden min-[900px]:row-start-2 min-[1280px]:col-start-2"
        >
          {/* 5.1b, ruling 7: the map element can take the focus; 5.1d gives it the arrow keys. */}
          <div
            ref={rootRef}
            data-testid="map"
            role="region"
            aria-label="Map"
            tabIndex={0}
            onPointerDown={(e) => {
              mapPressedAt.current = e.timeStamp;
            }}
            className="peer absolute inset-0 touch-none overflow-hidden bg-sea outline-none select-none"
          >
            {failed ? (
              <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-panel">
                The map&rsquo;s data could not be loaded.
              </p>
            ) : (
              <>
                <canvas
                  ref={baseRef}
                  role="img"
                  aria-label={CANVAS_NAME}
                  className="absolute top-0 left-0 origin-top-left will-change-transform"
                />
                <canvas
                  ref={overlayRef}
                  aria-hidden="true"
                  className="absolute top-0 left-0"
                />
                <canvas
                  ref={namesRef}
                  aria-hidden="true"
                  data-testid="names"
                  className="absolute top-0 left-0 origin-top-left will-change-transform"
                />
              </>
            )}
          </div>
          {/* 5.1b, ruling 7 as amended: the map's focus ring, a 2 px `accent` ring inside its edge on
            :focus-visible, drawn above the canvases (an outline on the map element is painted
            under them) and never taking the pointer. */}
          <div
            aria-hidden="true"
            data-testid="map-focus-ring"
            className="pointer-events-none absolute inset-0 hidden border-2 border-accent peer-focus-visible:block"
          />
          {/* 5.1b, ruling 2, and 5.1c, ruling 13: what is placed from the map's right edge is placed
            from the panel's left edge while it shows; in a sideways window the chip row ends at it,
            and the pill and its card end 10 px short of it. The sheet lies over all three. 5.3c,
            ruling 2: where the panel is a sheet, globals.css spans the chip row across the window
            (`sheet-chips`), so a region page's HTML, built for the panel at the right, does too.
            Ruling 5: in the compact and phone layouts the card's top stays at or below the chip
            row's foot (90 px down on a phone, 44 px in the compact layout: its top, 56 or 10 px,
            and its height, a 30 px chip and the row's 4 px of padding); Legend.tsx scrolls what
            does not fit. */}
          <LayerChips
            layer={layer}
            onChoose={chooseLayer}
            className={`sheet-chips top-[56px] min-[900px]:top-[10px] min-[1280px]:hidden ${sideShown ? "right-[344px] min-[900px]:right-[404px]" : ""}`}
          />
          {/* 6.3a-6, ruling 1 and amendment 1: the intro line's column, in the page's order directly
            after the chips. */}
          {introShown && (
            <IntroLine sideShown={sideShown} onClose={closeIntro} />
          )}
          {data && choice && (
            <Legend
              id={LEGEND_ID}
              data={data}
              choice={choice}
              seen={seen}
              onChange={change}
              onClose={closeLegend}
              className={`follows-sheet ${legendOpen ? "flex" : "hidden"} flex-col ${sideShown ? "right-[354px]" : "right-[10px]"} bottom-[calc(var(--sheet-h)+58px)] left-[10px] z-20 max-h-[calc(100%-var(--sheet-h)-148px)] min-[900px]:right-auto min-[900px]:max-h-[calc(100%-106px)] min-[1280px]:max-h-none min-[900px]:bottom-[62px] min-[900px]:left-[14px] min-[900px]:w-[318px] min-[1280px]:bottom-[14px] min-[1280px]:flex`}
            />
          )}
          {/* 6.1d, ruling 5: the pill shows from the first stage; its strip's card, when the rest is in. */}
          {/* 6.3a-6, amendment 1: Whole map, then the pill, in a wrapper that takes the pill's place
            and placing classes (and no press). Under 900 px the control sits 8 px above the pill,
            their right edges equal, whatever the pill's height; it is hidden while the pill's legend
            card is open and until the pill shows. From 900 px it is placed from the wrapper by fixed
            offsets onto the zoom card (38 by 72 px, 14 px from the foot, its right edge 48 px right
            of the pill's): 8 px above the card, right edges equal. */}
          {(pillShown || wholeShown) && (
            <div
              className={`follows-sheet pointer-events-none absolute z-10 flex flex-col items-end gap-2 ${sheetShown && sheet === "full" ? "invisible" : ""} ${sideShown ? "right-[354px]" : "right-[10px]"} bottom-[calc(var(--sheet-h)+8px)] left-[10px] min-[900px]:bottom-[14px] min-[900px]:left-[14px] ${panelShown ? "min-[900px]:right-[466px]" : "min-[900px]:right-[62px]"}`}
            >
              {wholeShown && (
                <WholeMapLink
                  onPress={wholeMap}
                  className={`min-[900px]:absolute min-[900px]:right-[-48px] min-[900px]:bottom-[80px] ${!pillShown || (legendOpen && data !== null) ? "max-[899.98px]:invisible" : ""}`}
                />
              )}
              {pillShown && (
                <Pill
                  data={first}
                  choice={choice}
                  seen={seen}
                  // 6.1d: the card is in the page only once the rest is in.
                  open={legendOpen && data !== null}
                  legendId={LEGEND_ID}
                  stripRef={stripRef}
                  onToggle={toggleLegend}
                  className="pointer-events-auto self-stretch min-[1280px]:hidden"
                />
              )}
            </div>
          )}
          <ZoomButtons
            onZoom={zoom}
            className={`hidden min-[900px]:flex ${panelShown ? "min-[900px]:right-[418px]" : ""}`}
          />
          {panelShown && (
            <Panel
              key={panelKey}
              model={model}
              compare={pair}
              picking={picking}
              onCompare={toggleCompare}
              onShare={share}
              onCopy={copy}
              sheet={built ? "half" : sheetShown ? sheet : null}
              built={built}
              onSheet={settleSheet}
              onDrag={dragSheet}
              onClose={closePanel}
              panelRef={panelRef}
              mapPressedAt={mapPressedAt}
            />
          )}
          {/* 5.1b, ruling 8: a polite live region says the name and the badge when the selection
            changes; 5.1e, ruling 2: the notice when picking starts, and the two names when B is
            chosen. */}
          <p aria-live="polite" className="sr-only">
            {!panelShown
              ? ""
              : picking
                ? NOTICE
                : pair
                  ? `Comparing ${pair.a.name} with ${pair.b.name}.`
                  : `${model.head.name}. ${model.badge.name}.`}
          </p>
        </main>
        <ShareNotice
          notice={shareNotice.notice}
          boxRef={shareNotice.boxRef}
          onClose={() => closeNotice(true)}
        />
        {/* 5.2a: the Receipts drawer, over everything (the top bar is z-40). */}
        {receipts && data && Receipts && (
          <ReceiptsGuard onError={closeReceipts}>
            <Receipts data={data} target={receipts} onClose={closeReceipts} />
          </ReceiptsGuard>
        )}
      </div>
    </ReceiptsContext>
  );
}
