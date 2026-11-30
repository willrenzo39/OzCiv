// The 32 icons of design/icons.svg (DESIGN.md §2.6; PHASES 4.2, shared ruling 8): each icon's path
// data on its 24 px grid, copied path for path. icons.test.ts fails if one differs or is missing.
// Draw with a 1.8 px stroke (on the 24 px grid), round caps and joins; the three in SOLID_ICONS are filled.

export const ICONS = {
  terrain: "M3 19l6-10l4 6l2.5-3.5L21 19z",
  gold: "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17z M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z",
  food: "M12 21V7 M12 12c-2.6 0-4.2-1.6-4.2-4.2c2.6 0 4.2 1.6 4.2 4.2z M12 12c2.6 0 4.2-1.6 4.2-4.2c-2.6 0-4.2 1.6-4.2 4.2z M12 17.5c-2.6 0-4.2-1.6-4.2-4.2c2.6 0 4.2 1.6 4.2 4.2z M12 17.5c2.6 0 4.2-1.6 4.2-4.2c-2.6 0-4.2 1.6-4.2 4.2z M12 7c-1.3-1.1-1.3-3.2 0-4.3c1.3 1.1 1.3 3.2 0 4.3z",
  production: "M3 20h18 M4.5 20v-9l5 3v-3l5 3v-3l5 3v6 M17 12.8V4.5h2.5v9.8",
  science:
    "M9.5 3.5h5 M10.5 3.5v5.2L5.6 18a1.8 1.8 0 0 0 1.6 2.6h9.6a1.8 1.8 0 0 0 1.6-2.6L13.5 8.7V3.5 M8 15h8",
  housing: "M3.5 11.5 12 4l8.5 7.5 M6 9.8V20h12V9.8 M10 20v-5h4v5",
  hazard: "M12 4 21.5 20h-19z M12 10v4.5 M12 17.3v.2",
  population:
    "M9 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6z M3.5 20c0-3.3 2.4-5.5 5.5-5.5s5.5 2.2 5.5 5.5 M16 5.2a3 3 0 0 1 0 5.6 M17.5 14.8c2 .7 3.2 2.6 3.2 5.2",
  badges:
    "M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3z M12 8.2v7.6 M8.6 10.2l6.8 3.6 M15.4 10.2l-6.8 3.6",
  mine: "M3 6h18 M5.5 6l3 5h7l3-5 M8.5 11l1.8 4h3.4l1.8-4 M10.3 15 12 19l1.7-4",
  power: "M13.5 3 5.5 13.5H11L10 21l8.5-11H13z",
  campus:
    "M2.5 9.5 12 5l9.5 4.5L12 14z M6.5 11.6V16c1.5 1.6 3.4 2.3 5.5 2.3s4-.7 5.5-2.3v-4.4 M21.5 9.5V15",
  research:
    "M4.5 6a10.5 10.5 0 0 0 13.5 13.5 M4.5 6 18 19.5 M11.2 12.8l5-5 M17.6 6.4v.1 M8 16l-3 5h8.5l-1.5-2.5",
  wonder:
    "M12 2.5c.9 5.2 3.3 7.6 9.5 9.5c-6.2 1.9-8.6 4.3-9.5 9.5c-.9-5.2-3.3-7.6-9.5-9.5c6.2-1.9 8.6-4.3 9.5-9.5z",
  wonder_built:
    "M3.5 3.5h17v17h-17z M12 6.5c.6 3.2 2.1 4.7 5.5 5.5c-3.4.8-4.9 2.3-5.5 5.5c-.6-3.2-2.1-4.7-5.5-5.5c3.4-.8 4.9-2.3 5.5-5.5z",
  fifo: "M12 2.5c1 0 1.6 1 1.6 2.4V9l7.4 4.6v2l-7.4-2.2v4.4l2.4 1.8v1.6L12 20l-4 1.2v-1.6l2.4-1.8v-4.4L3 15.6v-2L10.4 9V4.9c0-1.4.6-2.4 1.6-2.4z",
  finance:
    "M10 20V5.5l4-2.5v17 M4 20v-8h6 M14 9h6v11 M2.5 20h19 M12 8v.2 M12 11.5v.2 M12 15v.2",
  government:
    "M3 9.5 12 4l9 5.5z M5.5 9.5V18 M9.8 9.5V18 M14.2 9.5V18 M18.5 9.5V18 M3 18h18 M2 20.5h20",
  renewable: "M12 11v10 M12 11V3.5 M12 11l6.5 3.7 M12 11l-6.5 3.7 M9 21h6",
  tourism:
    "M12 4.2a3.3 3.3 0 1 0 0 6.6a3.3 3.3 0 0 0 0-6.6z M3 15.5c1.5-1.6 3-1.6 4.5 0s3 1.6 4.5 0s3-1.6 4.5 0s3 1.6 4.5 0 M3 19.8c1.5-1.6 3-1.6 4.5 0s3 1.6 4.5 0s3-1.6 4.5 0s3 1.6 4.5 0",
  retirement:
    "M3 15h18 M7 15a5 5 0 0 1 10 0 M12 6.5V4 M5.8 8.8 4.2 7.2 M18.2 8.8l1.6-1.6 M6.5 19h11",
  boomtown:
    "M4.5 20v-3.5 M9.5 20v-6 M14.5 20v-8.5 M19.5 20V8.5 M4 11.5l5-4.5l3.5 2.5L19 3.5 M15.5 3.5H19V7",
  freight:
    "M2.5 7h19v9.5h-19z M6.4 7v9.5 M10.2 7v9.5 M13.8 7v9.5 M17.6 7v9.5 M6 19.5v.2 M18 19.5v.2",
  knowledge:
    "M12 6.5c-2-1.5-5-2-8.5-1.5v13c3.5-.5 6.5 0 8.5 1.5c2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5z M12 6.5v13",
  commuter:
    "M7 3.5h10a2 2 0 0 1 2 2V15a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 15V5.5a2 2 0 0 1 2-2z M5 10.5h14 M8.5 14v.2 M15.5 14v.2 M8 17.5 6 21 M16 17.5l2 3.5",
  inner_city:
    "M3 20V9.5h4V20 M7 20V4h5v16 M12 20v-8.5h4V20 M16 20V7h5v13 M2 20h20",
  suburbia:
    "M3 12l6-5.5l6 5.5 M4.8 10.6V20h8.4v-9.4 M18.5 20v-5 M18.5 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6z M2 20h20",
  remote:
    "M12 11.5 8 21 M12 11.5 16 21 M9.4 17h5.2 M12 2.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9z M12 2.5v9 M7.5 7h9 M16.5 7H21",
  regional_city:
    "M10 20V8l2-4.5L14 8v12 M4 20v-7h6 M14 13h6v7 M2.5 20h19 M12 10.6v.2",
  shire: "M4 20V10l8-5.5l8 5.5v10z M9 20v-6h6v6 M9 14l6 6 M15 14l-6 6",
  compare: "M4 7h13 M14 4l3 3l-3 3 M20 17H7 M10 14l-3 3l3 3",
  share: "M12 15V4 M8 7.5 12 3.5l4 4 M5 12v8h14v-8",
} as const;

export type IconName = keyof typeof ICONS;

/** Drawn filled; every other icon is stroked. */
export const SOLID_ICONS: ReadonlySet<IconName> = new Set<IconName>([
  "wonder",
  "power",
  "fifo",
]);

/** The grid the paths are drawn on, and the stroke width on it. */
export const ICON_GRID = 24;
export const ICON_STROKE = 1.8;
