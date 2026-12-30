import { ICONS } from "../data/content";

const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

export const SunIcon = ({ className }) => (
  <svg {...base} className={className}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
export const MoonIcon = ({ className }) => (
  <svg {...base} className={className}><path d="M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" /></svg>
);
export const MenuIcon = () => (
  <svg {...base}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const CloseIcon = () => (
  <svg {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const WhatsAppIcon = () => (
  <svg {...base}><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z" /><path d="M9 9c0 3 3 6 6 6l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 9z" /></svg>
);

// Product line icon (48x48 paths from the content data).
export function ProductIcon({ name }) {
  return (
    <svg className="ic" viewBox="0 0 48 48" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />
  );
}

// The corrugation wave used as a divider.
export function FluteLine({ style }) {
  let d = "M0 18";
  for (let x = 0; x < 1200; x += 30) d += ` Q${x + 15} -2 ${x + 30} 18`;
  return (
    <svg className="flute-line" viewBox="0 0 1200 22" preserveAspectRatio="none" aria-hidden="true" style={style}>
      <path d="M0 4h1200M0 18h1200" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d={d} stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}
