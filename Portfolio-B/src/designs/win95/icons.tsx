/**
 * OPTION B — Windows 95 pixel icons.
 * Hand-drawn SVG (crispEdges + a 16-colour palette) so they scale and can be
 * recoloured. Nothing here touches Option A.
 */

type IconProps = { size?: number; className?: string };

const box = (props: IconProps) => ({
  width: props.size ?? 32,
  height: props.size ?? 32,
  viewBox: "0 0 32 32",
  shapeRendering: "crispEdges" as const,
  "aria-hidden": true as const,
  className: props.className,
});

export function IconComputer(p: IconProps) {
  return (
    <svg {...box(p)}>
      <rect x="3" y="4" width="26" height="19" fill="#c0c0c0" stroke="#000" />
      <rect x="5" y="6" width="22" height="15" fill="#008080" />
      <rect x="6" y="7" width="9" height="2" fill="#00c0c0" />
      <rect x="6" y="10" width="6" height="2" fill="#00c0c0" />
      <rect x="13" y="23" width="6" height="3" fill="#808080" />
      <rect x="7" y="26" width="18" height="3" fill="#c0c0c0" stroke="#000" />
      <rect x="21" y="19" width="3" height="2" fill="#004040" />
    </svg>
  );
}

export function IconFolder(p: IconProps) {
  return (
    <svg {...box(p)}>
      <rect x="2" y="8" width="12" height="4" fill="#ffd766" stroke="#000" />
      <rect x="2" y="11" width="28" height="17" fill="#ffd766" stroke="#000" />
      <rect x="4" y="13" width="24" height="3" fill="#fff0b8" />
    </svg>
  );
}

export function IconDocText(p: IconProps) {
  return (
    <svg {...box(p)}>
      <rect x="6" y="3" width="17" height="26" fill="#fff" stroke="#000" />
      <rect x="17" y="3" width="6" height="6" fill="#d8d8d8" stroke="#000" />
      <rect x="9" y="12" width="12" height="2" fill="#404040" />
      <rect x="9" y="16" width="12" height="2" fill="#404040" />
      <rect x="9" y="20" width="8" height="2" fill="#404040" />
    </svg>
  );
}

export function IconCertificate(p: IconProps) {
  return (
    <svg {...box(p)}>
      <rect x="4" y="5" width="24" height="17" fill="#fff" stroke="#000" />
      <rect x="7" y="8" width="14" height="2" fill="#000080" />
      <rect x="7" y="12" width="18" height="2" fill="#808080" />
      <rect x="7" y="16" width="11" height="2" fill="#808080" />
      <path d="M12 22h4v6h-4z" fill="#c00000" stroke="#000" />
      <path d="M18 22h4v6h-4z" fill="#c00000" stroke="#000" />
      <path d="M20 3l1.6 3.3 3.4.5-2.5 2.5.6 3.4-3-1.7-3 1.7.6-3.4L15.2 3.8l3.4-.5z" fill="#ffd766" stroke="#000" strokeWidth="0.6" />
    </svg>
  );
}

export function IconMail(p: IconProps) {
  return (
    <svg {...box(p)}>
      <rect x="2" y="7" width="28" height="19" fill="#fff" stroke="#000" />
      <path d="M2 7l14 11L30 7" fill="none" stroke="#000" strokeWidth="2" />
      <path d="M2 26l10-9M30 26l-10-9" fill="none" stroke="#808080" />
    </svg>
  );
}

export function IconBin(p: IconProps) {
  return (
    <svg {...box(p)}>
      <path d="M8 9h16l-2 19H10z" fill="#c0c0c0" stroke="#000" />
      <rect x="6" y="6" width="20" height="3" fill="#d8d8d8" stroke="#000" />
      <rect x="13" y="3" width="6" height="3" fill="#d8d8d8" stroke="#000" />
      <rect x="12" y="12" width="2" height="13" fill="#808080" />
      <rect x="18" y="12" width="2" height="13" fill="#808080" />
    </svg>
  );
}

export function IconFlag(p: IconProps) {
  return (
    <svg {...box(p)}>
      <rect x="3" y="6" width="12" height="9" fill="#e03c3c" stroke="#000" strokeWidth="0.7" />
      <rect x="16" y="6" width="12" height="9" fill="#3ca63c" stroke="#000" strokeWidth="0.7" />
      <rect x="3" y="16" width="12" height="9" fill="#2b57c9" stroke="#000" strokeWidth="0.7" />
      <rect x="16" y="16" width="12" height="9" fill="#e0c33c" stroke="#000" strokeWidth="0.7" />
    </svg>
  );
}

export function IconSpeaker(p: IconProps) {
  return (
    <svg {...box(p)}>
      <path d="M6 13h5l6-5v16l-6-5H6z" fill="#c0c0c0" stroke="#000" />
      <path d="M21 11c2 2 2 8 0 10M24 8c3.5 3.5 3.5 12 0 16" fill="none" stroke="#000" strokeWidth="1.5" />
    </svg>
  );
}

export function IconPower(p: IconProps) {
  return (
    <svg {...box(p)}>
      <rect x="4" y="5" width="24" height="17" fill="#c0c0c0" stroke="#000" />
      <rect x="6" y="7" width="20" height="13" fill="#008080" />
      <rect x="11" y="24" width="10" height="3" fill="#808080" />
      <rect x="8" y="27" width="16" height="2" fill="#c0c0c0" stroke="#000" />
    </svg>
  );
}

/** tiny glyphs for the title-bar buttons */
export function GlyphMin() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="5" width="6" height="2" fill="#000" />
    </svg>
  );
}

export function GlyphMax() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="0" y="0" width="8" height="8" fill="none" stroke="#000" />
      <rect x="0" y="0" width="8" height="2" fill="#000" />
    </svg>
  );
}

export function GlyphClose() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M1 1l6 6M7 1l-6 6" stroke="#000" strokeWidth="1.6" />
    </svg>
  );
}
