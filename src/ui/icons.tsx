import type { JSX } from 'react';

/** Hand-drawn line icon set (24×24, stroke-based). */
const P: Record<string, JSX.Element> = {
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  back: <path d="M15 5l-7 7 7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  undo: <path d="M9 7L4 12l5 5M4 12h10a6 6 0 010 12h-2" transform="translate(0 -4)" />,
  redo: <path d="M15 7l5 5-5 5M20 12H10a6 6 0 000 12h2" transform="translate(0 -4)" />,
  hint: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.3 1.1 2.2V16h5v-.0c0-.9.4-1.6 1.1-2.2A6 6 0 0012 3z" />
    </>
  ),
  place: (
    <>
      <circle cx="12" cy="9" r="4" />
      <path d="M5 21c.8-3.6 3.6-6 7-6s6.2 2.4 7 6" />
    </>
  ),
  cross: <path d="M6 6l12 12M18 6L6 18" strokeWidth="2.6" />,
  pencil: (
    <>
      <path d="M4 20l1-4L16 5l3 3L8 19l-4 1z" />
      <path d="M14 7l3 3" />
    </>
  ),
  eraser: (
    <>
      <path d="M8 20h12" />
      <path d="M4 15l9-9a2 2 0 012.8 0l3.2 3.2a2 2 0 010 2.8L13 18H7z" />
      <path d="M9 10l6 6" />
    </>
  ),
  gavel: (
    <>
      <path d="M14 4l6 6M11 7l6 6M12.5 5.5l-4 4M18.5 11.5l-4 4" />
      <path d="M10.5 11.5L4 18l2 2 6.5-6.5" />
      <path d="M3 21h9" />
    </>
  ),
  zoomIn: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" />
    </>
  ),
  zoomOut: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M7.5 10.5h6" />
    </>
  ),
  fit: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  fullscreen: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5M9 9l-4-4M15 9l4-4M9 15l-4 4M15 15l4 4" />,
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5" />
      <circle cx="12" cy="12" r="6.6" />
    </>
  ),
  sound: (
    <>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" />
    </>
  ),
  share: (
    <>
      <circle cx="6" cy="12" r="2.6" />
      <circle cx="18" cy="6" r="2.6" />
      <circle cx="18" cy="18" r="2.6" />
      <path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="M8 14h2M14 14h2M8 17h2" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 006.5 23H20v-5" transform="translate(0 -2)" />
      <path d="M8 7h8M8 10.5h6" />
    </>
  ),
  chart: <path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8" />,
  play: <path d="M8 5l11 7-11 7z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  badge: (
    <>
      <path d="M12 2.5l2.2 2 3-.4.6 2.9 2.6 1.5-1.2 2.7 1.2 2.7-2.6 1.5-.6 2.9-3-.4-2.2 2-2.2-2-3 .4-.6-2.9-2.6-1.5L4.4 11l-1.2-2.7L5.8 6.8l.6-2.9 3 .4z" />
      <path d="M9 11.5l2 2 4-4" />
    </>
  ),
  lens: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="M14.5 14.5L21 21" strokeWidth="2.6" />
      <path d="M7.5 8.5a3 3 0 012-2" />
    </>
  ),
  crown: (
    <>
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" />
      <path d="M5 19h14" />
    </>
  ),
  brain: (
    <>
      <path d="M9.5 4A3 3 0 006.6 7 3 3 0 004.5 12a3 3 0 001.8 4.7A3 3 0 009.5 20H12V4z" />
      <path d="M14.5 4a3 3 0 012.9 3 3 3 0 012.1 5 3 3 0 01-1.8 4.7A3 3 0 0114.5 20H12V4z" />
    </>
  ),
  star: <path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 2.8 1.1-6.1L3.2 9.4l6.1-.8z" />,
  flame: <path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-3.4 2.5-5.4 3.6-8.3.6 2 1.7 3 2.6 3.4C12.2 6.6 13.2 4.2 15 3c-.2 3 3.5 5.6 3.5 10.6C18.5 18 16 21 12 21z" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  folder: (
    <>
      <path d="M3 6.5A1.5 1.5 0 014.5 5H10l2 2.5h7.5A1.5 1.5 0 0121 9v9.5a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18.5z" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  notebook: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1.5" />
      <path d="M9 3v18M12 8h4M12 11.5h4" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" strokeWidth="2.6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v6M12 7.5v.5" strokeWidth="2.4" />
    </>
  ),
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="9" cy="9" r="1.1" fill="currentColor" />
      <circle cx="15" cy="15" r="1.1" fill="currentColor" />
      <circle cx="15" cy="9" r="1.1" fill="currentColor" />
      <circle cx="9" cy="15" r="1.1" fill="currentColor" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2" />
    </>
  ),
  rooms: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1" />
      <path d="M3.5 11h8V3.5M11.5 11v9.5M11.5 15h9" />
    </>
  ),
  skull: (
    <>
      <path d="M12 3c-4.4 0-7.5 3-7.5 7.2 0 2.4 1 4 2.5 5V18h10v-2.8c1.5-1 2.5-2.6 2.5-5C19.5 6 16.4 3 12 3z" />
      <circle cx="9" cy="11" r="1.6" />
      <circle cx="15" cy="11" r="1.6" />
      <path d="M10 18v3M14 18v3" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </>
  ),
  restart: <path d="M4 12a8 8 0 108-8 8.3 8.3 0 00-6 2.6L4 9M4 4v5h5" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8" />
    </>
  ),
  rows: <path d="M3 8h18M3 16h18M3 4h18v16H3z" />,
  expand: <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />,
  shrink: <path d="M20 4l-6 6M14 5v5h5M4 20l6-6M10 19v-5H5" />,
  label: <path d="M3 8.5A1.5 1.5 0 014.5 7h15A1.5 1.5 0 0121 8.5v7a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 15.5zM7 12h10" />,
  inspect: <path d="M10.5 4a6.5 6.5 0 110 13 6.5 6.5 0 010-13zM15.5 15.5L20 20M10.5 8v5M10.5 6.4v.1" />,
  chevL: <path d="M15 5l-7 7 7 7" strokeWidth="2.6" />,
  chevR: <path d="M9 5l7 7-7 7" strokeWidth="2.6" />,
  chevU: <path d="M5 15l7-7 7 7" />,
  chevD: <path d="M5 9l7 7 7-7" />,
  clearHl: <path d="M4 20L20 4M7 4h13v13" />,
  replay: <path d="M4 12a8 8 0 108-8 8.3 8.3 0 00-6 2.6L4 9M4 4v5h5M10 9l5 3-5 3z" />,
};

export function Icon({ name, size = 22, className, title }: { name: keyof typeof P | string; size?: number; className?: string; title?: string }) {
  return (
    <svg className={'icon ' + (className ?? '')} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      {P[name] ?? P.info}
    </svg>
  );
}
