// An icon of design/icons.svg as inline SVG, in the current text colour (DESIGN.md §2.6): stroked
// at 1.8 on its 24 px grid with round caps and joins, or filled for the three solid icons.
import {
  ICON_STROKE,
  ICONS,
  SOLID_ICONS,
  type IconName,
} from "../../lib/icons";

export function Icon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}) {
  const solid = SOLID_ICONS.has(name);
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d={ICONS[name]}
        fill={solid ? "currentColor" : "none"}
        stroke={solid ? "none" : "currentColor"}
        strokeWidth={solid ? undefined : ICON_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
