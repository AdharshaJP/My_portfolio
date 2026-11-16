// The original site ran on one 0→1 "story" value (u). Extra chapters are
// spliced in as "detours": while scrolling through one, u holds still at the
// detour's story point and the detour's own 0→1 value (q) drives it.
// Everything else keeps its original timing.
export const DETOUR_AT = 0.335; // story point after About
export const PROJECTS_AT = 0.7; // story point facing the project screens
const DETOURS = [
  { id: 'edu', at: DETOUR_AT, len: 0.18 },      // Academic background
  { id: 'skills', at: DETOUR_AT, len: 0.32 },   // Skills constellation
  { id: 'projects', at: PROJECTS_AT, len: 0.6 }, // Project gallery
];
// scroll position (in story units) where each detour starts
let acc = 0;
DETOURS.forEach((d) => { d.x = d.at + acc; acc += d.len; });
const TOTAL = 1 + acc;
const byId = Object.fromEntries(DETOURS.map((d) => [d.id, d]));

// story u → scroll fraction (lands just before any detour that starts at u)
export function toScroll(u) {
  const extra = DETOURS.reduce((n, d) => n + (d.at < u ? d.len : 0), 0);
  return (u + extra) / TOTAL;
}
// detour progress q → scroll fraction
export const detourScroll = (id, q) => (byId[id].x + q * byId[id].len) / TOTAL;

// scroll fraction → { u, edu, skills, projects }; each q is -1 before its detour and 2 after
export function fromScroll(s) {
  const x = s * TOTAL, out = {};
  let extra = 0, held = null;
  for (const d of DETOURS) {
    const local = (x - d.x) / d.len;
    out[d.id] = local < 0 ? -1 : local > 1 ? 2 : local;
    if (local >= 0 && local <= 1) held = d.at;
    if (local > 1) extra += d.len;
  }
  out.u = held ?? x - extra;
  return out;
}

// scroll fractions where each chapter begins (matches CHAPTERS / NAV order)
export const CH_START = [
  0,
  toScroll(0.17),
  detourScroll('edu', 0.1),
  detourScroll('skills', 0.05),
  detourScroll('skills', 1),
  detourScroll('projects', 0.02),
  toScroll(0.73),
  toScroll(0.9),
];

// the original page was 1100vh; keep the same scroll speed per chapter
export const SCROLL_VH = Math.round(1100 * TOTAL);
