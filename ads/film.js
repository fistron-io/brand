// Fistron ad: one function, frame(t) -> SVG markup for a 1920x1080 stage. Deterministic in t
// (seconds), so the same code gives the storyboard's stills and the video. The story is one
// skeleton (the tired face, quick cuts to the failing screen, the desperate face, Fištrónek
// flies in through the window, finds and fixes the problem, the blissful face, the end card);
// a variant (#flaky, #cause, #aicode, #slowci) changes the quick cuts, the monitor in the room
// and the scene of the fix. See README.md.
const W = 1920, H = 1080;
const C = {
  bg: "#0b1026", night: "#10162e", panel: "#151c3a", line: "#323c66", ink: "#d7dceb",
  muted: "#8a93b8", leaf: "#3fa66b", leafL: "#6ccb8f", red: "#d64545", yellow: "#f2c94c",
  indigo: "#24305e", wing: "#1a2347", white: "#ffffff", day: "#1d2a5c",
};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.70158, d = c + 1; return 1 + d * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const POSE = (name) => `../mascot/static/fistronek-${name}-on-dark.svg`;
const LOGO = "../logo/fistron-lockup-on-dark.svg";
const crow = (name, x, y, w, extra = "") =>
  `<image href="${POSE(name)}" x="${x}" y="${y}" width="${w}" height="${w * 0.925}" ${extra}/>`;
const txt = (s, x, y, size, o = {}) =>
  `<text x="${x}" y="${y}" font-family="${o.mono ? "IBM Plex Mono" : "IBM Plex Sans"}" font-size="${size}" font-weight="${o.w || 400}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || "start"}" ${o.ls ? `letter-spacing="${o.ls}"` : ""} ${o.op != null ? `opacity="${o.op}"` : ""}>${esc(s)}</text>`;

// Flaky, the flaky-test gremlin (shape from the brand repository), centred on 0,0.
let fid = 0;
function flaky(x, y, s, rot = 0) {
  const id = "fl" + fid++;
  const spikes = "M-22 -14 L-16 -34 L-6 -22 L0 -38 L6 -22 L16 -34 L22 -14 Z";
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><defs><clipPath id="${id}"><rect x="-40" y="-60" width="40" height="120"/></clipPath></defs>
  <path d="M-10 22 L-16 38 M10 22 L18 34" stroke="#8a93b8" stroke-width="5" stroke-linecap="round"/>
  <path d="${spikes}" fill="${C.leaf}"/><circle r="25" fill="${C.leaf}"/>
  <g clip-path="url(#${id})"><path d="${spikes}" fill="${C.red}"/><circle r="25" fill="${C.red}"/></g>
  <path d="${spikes}" fill="none" stroke="#c3cae0" stroke-width="3" stroke-linejoin="round"/><circle r="25" fill="none" stroke="#c3cae0" stroke-width="3"/>
  <circle cx="-8" cy="-4" r="7" fill="#fff"/><circle cx="-11" cy="-4" r="3.3" fill="#1b2033"/><circle cx="10" cy="-2" r="4.5" fill="#fff"/><circle cx="8" cy="-2" r="2.1" fill="#1b2033"/>
  <path d="M-11 9 L-6 5 L-1 10 L4 5 L9 10" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
}
const check = (x, y, s, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s * k})"><rect x="-50" y="-50" width="100" height="100" rx="22.5" fill="${C.leaf}"/><path d="M-24 2 L-8 20 L26 -18" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;

// The engineer, seen from behind: head, shoulders, optional headphones.
function engineer(x, y, s, o = {}) {
  const droop = o.droop || 0, hair = "#2a1d17", skin = "#b98264";
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${droop})">
  <path d="M-250 330 Q-250 150 -110 120 L110 120 Q250 150 250 330 Z" fill="${o.fill || "#1a2347"}" stroke="${C.line}" stroke-width="4"/>
  <rect x="-46" y="70" width="92" height="70" rx="20" fill="${skin}"/>
  <ellipse cx="-104" cy="26" rx="20" ry="34" fill="${skin}"/><ellipse cx="104" cy="26" rx="20" ry="34" fill="${skin}"/>
  <path d="M-102 30 Q-112 -60 -60 -96 Q-30 -122 0 -118 Q36 -124 66 -100 Q114 -64 102 30 Q96 78 60 98 L50 86 L40 100 L28 88 L14 104 L0 90 L-14 104 L-28 88 L-40 100 L-50 86 L-60 98 Q-96 78 -102 30 Z" fill="${hair}"/>
  <path d="M-30 -112 q-6 -18 10 -22 M8 -118 q10 -16 22 -6" stroke="${hair}" stroke-width="9" stroke-linecap="round" fill="none"/>
  ${o.phones ? `<path d="M-112 20 Q-112 -126 0 -126 Q112 -126 112 20" fill="none" stroke="${C.leafL}" stroke-width="14" stroke-linecap="round"/><rect x="-136" y="-8" width="40" height="78" rx="16" fill="${C.leaf}"/><rect x="96" y="-8" width="40" height="78" rx="16" fill="${C.leaf}"/>` : ""}
  </g>`;
}
function monitor(x, y, w, h, inner, o = {}) {
  return `<g><rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" rx="22" fill="#060a1c" stroke="${C.line}" stroke-width="4"/>
  <clipPath id="mon${x}${y}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${o.fill || C.night}"/>
  <g clip-path="url(#mon${x}${y})">${inner}</g>
  <rect x="${x + w / 2 - 40}" y="${y + h + 14}" width="80" height="${786 - (y + h + 14)}" fill="#060a1c"/><rect x="${x + w / 2 - 100}" y="784" width="200" height="16" rx="8" fill="#060a1c" stroke="${C.line}" stroke-width="3"/></g>`;
}
const LOG = [
  "[03:06:51] step 14/31  integration  shard 7",
  "  at retry (helpers/wait.py:88)",
  "  at login_flow (tests/test_login.py:42)",
  "WARN  connection reset by peer, retrying (3/5)",
  "  at request (client/http.py:211)",
  "ERROR TimeoutError: element #submit not found",
  "  at page.click (driver/page.py:402)",
  "INFO  collecting artifacts ... 1.2 GB",
  "  at teardown (conftest.py:57)",
  "ERROR AssertionError: expected 200, got 502",
  "  at assert_ok (helpers/http.py:19)",
  "WARN  flaky marker ignored for test_checkout",
  "INFO  retry 4 of 5",
  "  at run_shard (runner/shard.py:133)",
];
function logLines(x, y, w, n, off, size, o = {}) {
  let s = "";
  const lh = size * 1.55;
  const frac = off % 1, base = Math.floor(off);
  for (let i = -1; i < n + 1; i++) {
    const L = LOG[(((base + i) % LOG.length) + LOG.length) % LOG.length];
    const col = o.hot === (base + i) ? C.leafL : L.startsWith("ERROR") ? "#ff8a8a" : L.startsWith("WARN") ? C.yellow : C.muted;
    s += txt(L, x, y + (i - frac) * lh + lh, size, { mono: true, fill: col, op: o.dim && o.hot !== (base + i) ? o.dim : 1 });
  }
  return s;
}
function caption(s, p, o = {}) {
  if (Array.isArray(s)) {
    const y = o.y || 1010;
    return `<g opacity="${eo(p)}" transform="translate(0 ${(1 - eo(p)) * 24})">
  <rect x="0" y="${y - 150}" width="${W}" height="${H - y + 150}" fill="#070b1e" opacity="0.82"/>
  ${txt(s[0], W / 2, y - 66, o.size || 54, { w: 600, anchor: "middle", fill: o.fill || C.white, ls: "-0.5" })}
  ${txt(s[1], W / 2, y, o.size || 54, { w: 600, anchor: "middle", fill: o.fill2 || C.leafL, ls: "-0.5" })}</g>`;
  }
  const y = o.y || 985;
  return `<g opacity="${eo(p)}" transform="translate(0 ${(1 - eo(p)) * 24})">
  <rect x="0" y="${y - 92}" width="${W}" height="${H - y + 92}" fill="#070b1e" opacity="0.82"/>
  ${txt(s, W / 2, y, o.size || 58, { w: 600, anchor: "middle", fill: o.fill || C.white, ls: "-0.5" })}</g>`;
}
function sticker(s, x, y, p, o = {}) {
  const k = back(clamp(p));
  const w = s.length * (o.size || 54) * 0.56 + 80;
  return `<g transform="translate(${x} ${y}) rotate(${o.rot || -4}) scale(${k})" opacity="${clamp(p * 4)}">
  <rect x="${-w / 2}" y="-58" width="${w}" height="104" rx="18" fill="${o.bg || C.yellow}"/>
  ${txt(s, 0, 12, o.size || 54, { w: 600, anchor: "middle", fill: o.fg || "#1b2033" })}</g>`;
}


// The desk, seen over the engineer's shoulder. mood "night": messy; "day": tidy.
function duck(x, y, s, happy) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-22" rx="34" ry="24" fill="${C.yellow}" stroke="#c99a1e" stroke-width="3"/><circle cx="20" cy="-54" r="18" fill="${C.yellow}" stroke="#c99a1e" stroke-width="3"/>
  <path d="M34 -56 L52 -50 L34 -44 Z" fill="#e8a33a"/><circle cx="24" cy="-58" r="3.5" fill="#1b2033"/>${happy ? `<path d="M18 -66 q6 -5 12 0" stroke="#1b2033" stroke-width="2.5" fill="none"/>` : `<path d="M18 -68 l12 4" stroke="#1b2033" stroke-width="2.5"/>`}</g>`;
}
function mug(x, y, o = {}) {
  if (o.tipped) return `<g transform="translate(${x} ${y}) scale(1.4)"><ellipse cx="-40" cy="-2" rx="${62 * (o.spill || 1)}" ry="9" fill="#7a4a26"/>
    <g transform="rotate(-84)"><path d="M-24 -50 H24 L18 0 H-18 Z" fill="#e8ebf5" stroke="${C.line}" stroke-width="3"/><path d="M24 -38 q22 4 0 26" fill="none" stroke="#e8ebf5" stroke-width="6"/></g></g>`;
  return `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(1.4)"><path d="M-24 -50 H24 L18 0 H-18 Z" fill="${o.fill || "#e8ebf5"}" stroke="${C.line}" stroke-width="3"/><path d="M24 -38 q22 4 0 26" fill="none" stroke="${o.fill || "#e8ebf5"}" stroke-width="6"/>${o.steam ? `<path d="M-8 -66 q8 -12 0 -24 M8 -66 q8 -12 0 -24" stroke="${C.muted}" stroke-width="4" fill="none" opacity="${o.steam}"/>` : ""}</g>`;
}
function deskScene(t, mood) {
  const night = mood === "night";
  const top = night ? "#1b2550" : "#2c3c7a", edge = night ? "#121a3c" : "#203066", hi = night ? "#323c66" : "#5b6ea8";
  const lampOn = night ? 0.25 : 0.55;
  let s = `<path d="M60 806 H1860 L1900 838 H20 Z" fill="${top}"/><rect x="20" y="838" width="1880" height="70" fill="${edge}"/><path d="M60 806 H1860" stroke="${hi}" stroke-width="5"/>
  <path d="M250 600 L170 806 H420 Z" fill="${night ? C.yellow : "#fff6d6"}" opacity="${lampOn * 0.35}"/>
  <path d="M150 806 H250 M200 806 L200 680 L300 600" stroke="#8a93b8" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M262 560 L344 586 L300 640 Z" fill="#8a93b8"/>
  <rect x="1240" y="782" width="70" height="26" rx="13" fill="#8a93b8"/>`;
  if (night) {
    s += `<circle cx="470" cy="790" r="20" fill="#e8ebf5" opacity="0.9"/><path d="M458 780 l10 8 l-6 10 M478 784 l-8 10" stroke="#8a93b8" stroke-width="2" fill="none"/>
    <circle cx="1390" cy="796" r="16" fill="#e8ebf5" opacity="0.9"/>
    ${duck(560, 808, 1.0, false)}
    ${mug(1290, 806, { rot: -6 })}${mug(1400, 808, { steam: 0.4 + 0.4 * Math.sin(t * 6) })}${mug(330, 806, { rot: 3 })}
    ${mug(1570, 800, { tipped: true, spill: 0.8 + 0.2 * eo(seg(t, 0, 2)) })}`;
  } else {
    s += `${duck(560, 808, 1.0, true)}
    <g transform="translate(400 806)"><path d="M-30 0 L-24 -46 H24 L30 0 Z" fill="#a8603a"/><path d="M0 -46 Q-40 -110 -10 -140 Q0 -100 0 -46 Q30 -120 46 -112 Q30 -80 0 -46" fill="${C.leaf}"/></g>
    ${mug(1640, 806, { fill: C.leafL, steam: 0.6 })}`;
  }
  return s;
}


// The monitor in the room (s1bB), as each variant's problem shows on it (its inner, clipped to
// the screen at 560,150 of 800x480).
const failedBuild = (t) => `<g>${logLines(590, 240, 760, 11, t * 1.2, 24)}</g><rect x="560" y="150" width="800" height="74" fill="${C.red}"/>${txt("✕  BUILD FAILED   #4,814", 590, 199, 36, { w: 600, fill: "#fff", mono: true })}`;
const bigPullRequest = () => `<rect x="560" y="150" width="800" height="480" fill="${C.panel}"/>
  ${txt("Pull request #812 · written by AI", 600, 220, 30, { fill: C.muted })}
  ${txt("+2,847 lines", 600, 380, 96, { mono: true, fill: C.leafL, w: 500 })}
  ${txt("41 files · 0 tests", 600, 460, 40, { fill: C.ink })}
  <g transform="translate(1200 560) rotate(-10)"><rect x="-120" y="-44" width="240" height="88" rx="14" fill="none" stroke="${C.leafL}" stroke-width="7"/>${txt("LGTM", 0, 18, 56, { w: 600, anchor: "middle", fill: C.leafL })}</g>`;
const slowPipeline = (t) => { const spin = (t * 6) % (2 * Math.PI);
  return `<rect x="560" y="150" width="800" height="480" fill="${C.night}"/>
  ${txt("Pipeline running…", 960, 260, 44, { anchor: "middle", fill: C.ink, w: 600 })}
  <rect x="610" y="310" width="700" height="44" rx="22" fill="#151c3a" stroke="${C.line}" stroke-width="3"/><rect x="614" y="314" width="${692 * (0.9 + 0.08 * seg(t, 2.6, 6))}" height="36" rx="18" fill="${C.yellow}"/>
  ${txt("47 min", 960, 480, 120, { mono: true, anchor: "middle", fill: "#ff8a8a", w: 500 })}
  <g transform="translate(1290 250) rotate(${spin * 57.3})"><circle r="22" fill="none" stroke="${C.line}" stroke-width="7"/><path d="M0 -22 A22 22 0 0 1 22 0" stroke="${C.yellow}" stroke-width="7" fill="none" stroke-linecap="round"/></g>
  ${txt("waiting for the last test", 960, 570, 32, { anchor: "middle", fill: C.muted })}`; };

// ---- the scenes ----
function s1(t, o = {}) { // the room at night, the variant's problem on the monitor; the left window sash is open
  const inner = (o.screen || failedBuild)(t);
  return `<rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="120" y="110" width="300" height="380" rx="10" fill="#22306a" stroke="${C.line}" stroke-width="4"/>
  <circle cx="340" cy="190" r="50" fill="#e8ebf5"/><circle cx="362" cy="174" r="44" fill="#22306a"/>
  <circle cx="170" cy="150" r="3" fill="#c3cae0"/><circle cx="230" cy="200" r="2.5" fill="#c3cae0"/><circle cx="395" cy="280" r="2.5" fill="#c3cae0"/>
  <path d="M122 488 Q170 452 230 460 Q290 468 340 488 Z" fill="#060a1c"/>
  ${(() => { const up = eo(seg(t, 0.5, 0.9)) - eo(seg(t, 1.9, 2.2)); const sway = Math.sin(t * 4) * 4;
    return `<g transform="translate(196 466) scale(1.05)" fill="#060a1c">
    <path d="M-26 -2 C-40 -2 -50 -12 -50 -24 C-44 -16 -34 -12 -24 -14 Z" transform="rotate(${sway} -26 -6)"/>
    <path d="M-28 0 C-34 -16 -30 -34 -14 -44 L2 -50 L12 -38 C14 -26 14 -12 15 0 L8 0 L6 -16 L1 0 L-6 0 L-8 -8 L-16 0 Z"/>
    <g transform="rotate(${-up * 28} 4 -46)"><path d="M-6 -44 L-4 -56 L-1 -70 L5 -58 L8 -66 L11 -54 L30 -52 L33 -48 L14 -42 L10 -38 Z"/></g></g>
    <g opacity="${clamp(up * 2)}" transform="translate(150 ${396 - Math.sin(t * 6) * 3})">${txt("awoo", 0, 0, 22, { fill: "#e8ebf5", w: 600, mono: true })}</g>`; })()}
  <rect x="270" y="110" width="150" height="380" fill="#9fb4ff" opacity="0.13"/>
  <path d="M296 130 L330 130 L282 220 L270 220 Z M380 330 L406 330 L370 400 L350 400 Z" fill="#ffffff" opacity="0.10"/>
  <rect x="270" y="110" width="150" height="380" fill="none" stroke="#4a5a9a" stroke-width="10"/><path d="M270 300 H420" stroke="#4a5a9a" stroke-width="8"/>
  <rect x="110" y="100" width="320" height="400" rx="6" fill="none" stroke="#2c376a" stroke-width="18"/>
  <rect x="90" y="496" width="360" height="22" rx="4" fill="#2c376a"/>
  <path d="M118 108 L22 62 L22 560 L118 494 Z" fill="#9fb4ff" opacity="0.2"/>
  <path d="M40 120 L70 132 L40 260 L28 256 Z" fill="#ffffff" opacity="0.14"/>
  <path d="M118 108 L22 62 L22 560 L118 494 Z" fill="none" stroke="#4a5a9a" stroke-width="10" stroke-linejoin="round"/><path d="M22 312 L118 302" stroke="#4a5a9a" stroke-width="8"/>
  <path d="M440 84 C${470 + Math.sin(t * 2.4) * 18} 200 ${430 + Math.sin(t * 2.4 + 1) * 30} 340 ${478 + Math.sin(t * 2.4 + 2) * 24} 560 L520 560 C${500 + Math.sin(t * 2.4 + 2) * 20} 360 ${520 + Math.sin(t * 2.4 + 1) * 20} 200 500 84 Z" fill="#3b4a86" opacity="0.9"/>
  <rect x="400" y="74" width="140" height="14" rx="7" fill="#4a5a9a"/>
  <g transform="translate(1610 220)"><circle r="92" fill="#0f1738" stroke="${C.line}" stroke-width="5"/>${txt("05:41", 0, 18, 52, { mono: true, anchor: "middle", fill: C.red, w: 500 })}</g>
  ${monitor(560, 150, 800, 480, inner)}
  <rect x="0" y="806" width="${W}" height="280" fill="#0b1026"/>
  ${deskScene(t, "night")}
  ${engineer(960 + (o.dx || 0), 800, 1.0, { droop: o.droop != null ? o.droop : Math.sin(t * 1.6) * 1.5, turn: o.turn || 0 })}
  ${o.extra || ""}
  `;
}
function flyingCrow(x, y, w, flap) { // the crow of the chase pose, without Flaky
  return `<svg x="${x}" y="${y}" width="${w}" height="${w * 185 / 135}" viewBox="0 0 135 185" overflow="hidden"><g transform="translate(67 92) scale(1 ${1 - 0.12 * flap}) translate(-67 -92)"><image href="${POSE("chase")}" width="200" height="185"/></g></svg>`;
}
function s5(t, platform = "", offset = 0) { // 3.2 s, in its progress 0..1: the end card, engineering becomes your
  const p = eo(seg(t, 0, 0.2)), q = eo(seg(t, 0.12, 0.3)), k = eo(seg(t, 0.4, 0.5)), h = back(seg(t, 0.52, 0.66)), r = eo(seg(t, 0.66, 0.84));
  const wob = Math.sin(t * 14) * 3 * seg(t, 0.66, 1);
  const T = (x, size, inner, op) => `<text x="${x}" y="560" font-family="IBM Plex Sans" font-size="${size}" font-weight="600" text-anchor="middle" letter-spacing="-2" fill="${C.leafL}" opacity="${op}">${inner}</text>`;
  return `<rect width="${W}" height="${H}" fill="${C.night}"/>
  <g transform="translate(0 ${offset})">
  <image href="${LOGO}" x="${960 - 300}" y="${(platform ? 94 : 170) + (1 - p) * 30}" width="600" height="200" opacity="${p}" preserveAspectRatio="xMidYMid meet"/>
  ${platform}</g>
  ${T(960, 96, `Elevate <tspan dy="${-k * 50}" opacity="${1 - k}">engineering</tspan><tspan dy="${k * 50}"> potential.</tspan>`, q * (1 - seg(t, 0.44, 0.47)))}
  ${T(960, 110, `Elevate <tspan dy="${(1 - k) * 50}">your</tspan><tspan dy="${-(1 - k) * 50}" font-family="Noto Color Emoji" font-size="${100 * h}"> 🫵</tspan><tspan> potential.</tspan>`, seg(t, 0.44, 0.47))}
  <g opacity="${r}" transform="translate(960 760)"><rect x="-300" y="-58" width="600" height="116" rx="20" fill="${C.leaf}"/>${txt("Start your pilot", 0, 18, 52, { w: 600, anchor: "middle", fill: "#fff" })}</g>
  <g opacity="${r}">${txt("fistron.io", 960, 900, 44, { anchor: "middle", fill: C.ink, mono: true })}</g>`;
}

function face(t, mood, o = {}) {
  const tired = mood === "tired", worse = mood === "worse", desp = mood === "desperate", bliss = mood === "bliss";
  const skin = "#d2a07f", skinD = "#b98264", lid = "#c08a6a";
  let blink = 0.42;
  if (tired) blink = t < 0.6 ? 0.42 : t < 0.9 ? 0.42 + 0.56 * eo(seg(t, 0.6, 0.9)) : t < 1.15 ? 0.98 - 0.5 * eo(seg(t, 0.9, 1.15)) : 0.48;
  if (worse) blink = 0.58 + 0.3 * Math.max(0, Math.sin(t * 3.2));
  if (desp) blink = 0.02;
  const twitch = worse ? Math.sin(t * 70) * 0.08 * (Math.sin(t * 5) > 0.4 ? 1 : 0) : 0;
  const red = tired ? 0.45 : worse ? 0.62 : desp ? 0.55 : 0;
  const shake = desp ? Math.sin(t * 47) * 5 : worse ? Math.sin(t * 31) * 1.5 : 0;
  const eye = (cx, side) => {
    if (bliss) return `<path d="M${cx - 96} 578 Q${cx} 520 ${cx + 96} 578" stroke="#3a241a" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M${cx - 70 * side} 560 l${-20 * side} -18 M${cx - 40 * side} 548 l${-12 * side} -22" stroke="#3a241a" stroke-width="7" stroke-linecap="round"/>`;
    const L = clamp(blink + (side > 0 ? twitch : 0));
    const id = "eye" + mood + (side > 0 ? "R" : "L");
    const ps = desp ? 0.55 : 1, jx = desp ? Math.sin(t * 23 + side) * 10 : 0;
    const veins = [[-90, -10, -40, -2], [-80, 30, -36, 12], [70, -20, 36, -6], [86, 24, 44, 10], [-60, -40, -30, -20], [40, 40, 10, 16], [-40, 44, -14, 20]]
      .slice(0, worse || desp ? 7 : 5)
      .map(([a, b, c, d]) => `<path d="M${cx + a * side} ${560 + b} Q${cx + (a + c) / 2 * side} ${560 + (b + d) / 2 + 8} ${cx + c * side} ${560 + d}" stroke="#c62f2f" stroke-width="5.5" fill="none" stroke-linecap="round"/>`).join("");
    return `<clipPath id="${id}"><ellipse cx="${cx}" cy="560" rx="120" ry="${desp ? 90 : 78}"/></clipPath><g clip-path="url(#${id})">
      <ellipse cx="${cx}" cy="560" rx="120" ry="90" fill="#f6e4e4"/><ellipse cx="${cx}" cy="560" rx="120" ry="90" fill="#e05a5a" opacity="${red}"/>
      ${veins}
      <circle cx="${cx + 6 * side + jx}" cy="${desp ? 560 : 572}" r="${44 * ps}" fill="#4a3426"/><circle cx="${cx + 6 * side + jx}" cy="${desp ? 560 : 572}" r="${22 * ps}" fill="#120c08"/><circle cx="${cx + 16 * side + jx}" cy="${desp ? 548 : 556}" r="${9 * ps}" fill="#fff" opacity="0.8"/>
      <rect x="${cx - 130}" y="460" width="260" height="${12 + L * 170}" fill="${lid}"/>
      <path d="M${cx - 130} ${472 + L * 170} Q${cx} ${492 + L * 172} ${cx + 130} ${472 + L * 170}" stroke="#3a241a" stroke-width="9" fill="none"/>
      <rect x="${cx - 130}" y="${(desp ? 648 : 636) - L * 40}" width="260" height="60" fill="${lid}"/></g>
      <ellipse cx="${cx}" cy="560" rx="120" ry="${desp ? 90 : 78}" fill="none" stroke="#3a241a" stroke-width="7"/>
      ${desp ? `<path d="M${cx + 40 * side} 650 q${8 * side} ${30 + (t * 120) % 140} 0 ${60 + (t * 120) % 140}" stroke="#8fc6ff" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.85"/>` : ""}`;
  };
  const bags = (cx) => bliss ? "" : `<path d="M${cx - 112} 660 Q${cx} 710 ${cx + 112} 660" stroke="#7a4a62" stroke-width="${worse || desp ? 24 : 18}" fill="none" stroke-linecap="round" opacity="0.85"/>
      <path d="M${cx - 92} 694 Q${cx} 732 ${cx + 92} 694" stroke="#8a5a6a" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.55"/>`;
  const refl = (cx, id) => bliss ? `<clipPath id="${id}"><rect x="${cx - 150}" y="470" width="300" height="190" rx="46"/></clipPath><g clip-path="url(#${id})" opacity="0.42">${[0, 1, 2].map((i) => { const k = back(seg(t, 0.3 + i * 0.4, 0.5 + i * 0.4)); const bx = cx - 76, by = 513 + i * 52; return `<rect x="${cx - 95}" y="${494 + i * 52}" width="38" height="38" rx="9" fill="none" stroke="#e8ebf5" stroke-width="3"/><g transform="translate(${bx} ${by}) scale(${k}) translate(${-bx} ${-by})"><rect x="${cx - 95}" y="${494 + i * 52}" width="38" height="38" rx="9" fill="${C.leaf}"/><path d="M${cx - 86} ${513 + i * 52} l8 9 l15 -17" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="${cx - 44}" y="${506 + i * 52}" width="${[90, 70, 84][i]}" height="12" rx="6" fill="#e8ebf5"/>`; }).join("")}<g transform="translate(0 ${-220 * Math.pow(seg(t, 1.45, 2.3), 2)})"><path d="M${cx + 70} 500 q14 20 10 56 h-20 q-4 -36 10 -56 Z" fill="#e8ebf5"/><path d="M${cx + 62} 556 q8 ${18 + Math.sin(t * 40) * 6} 16 0 Z" fill="${C.yellow}" opacity="${seg(t, 1.4, 1.5)}"/></g></g>`
    : `<clipPath id="${id}"><rect x="${cx - 150}" y="470" width="300" height="190" rx="46"/></clipPath>
    <g clip-path="url(#${id})" opacity="0.28"><rect x="${cx - 120}" y="482" width="240" height="26" fill="${C.red}"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => { const y = 530 + ((i * 26 - t * 30) % 182 + 182) % 182; return `<rect x="${cx - 120}" y="${y}" width="${120 + (i * 37) % 110}" height="9" rx="4" fill="${i % 3 === 0 ? "#ff8a8a" : "#c3cae0"}"/>`; }).join("")}</g>`;
  const stubble = [...Array(worse || desp ? 110 : 70)].map((_, i) => { const a = i * 2.399, r = 60 + (i * 53) % 230; return `<circle cx="${960 + Math.cos(a) * r * 1.35}" cy="${930 + Math.abs(Math.sin(a)) * r * 0.5}" r="3.4" fill="#5a3a2a" opacity="0.45"/>`; }).join("");
  const yawn = tired ? eo(seg(t, 1.15, 1.6)) : 0;
  let mouth = `<ellipse cx="960" cy="${905 + yawn * 10}" rx="${70 - yawn * 10}" ry="${8 + yawn * 46}" fill="#4a1c1c"/>`;
  if (worse) mouth = `<path d="M880 905 q20 -10 40 0 t40 0 t40 0 t40 0" stroke="#4a1c1c" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  if (desp) mouth = `<path d="M830 890 Q960 850 1090 890 Q1070 1010 960 1010 Q850 1010 830 890 Z" fill="#4a1c1c"/><path d="M850 886 Q960 856 1070 886 L1064 906 Q960 880 856 906 Z" fill="#fff"/>`;
  if (bliss) mouth = `<path d="M850 870 Q960 990 1070 870 Q960 920 850 870 Z" fill="#4a1c1c"/><path d="M850 870 Q960 990 1070 870" stroke="#3a241a" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  const browL = desp ? `rotate(16 760 430) translate(0 -24)` : bliss ? `translate(0 -18)` : `rotate(${-4 - blink * 6} 760 430)`;
  const browR = desp ? `rotate(-16 1160 430) translate(0 -24)` : bliss ? `translate(0 -18)` : `rotate(${4 + blink * 6} 1160 430)`;
  const glassTilt = desp ? 7 : worse ? 3 : 0;
  const hairX = worse || desp ? `<path d="M700 200 l-50 -80 M880 160 l-10 -100 M1060 150 l40 -90 M1230 210 l70 -60 M820 190 l-60 -50" stroke="#2a1d17" stroke-width="22" stroke-linecap="round"/>` : "";
  const zoom = (o.z0 || 1.28) + (o.dz || 0.12) * eo(seg(t, 0, o.len || 1.8));
  const bg = bliss ? "#3b63c4" : C.bg;
  const glowC = bliss ? C.yellow : C.red;
  return `<rect width="${W}" height="${H}" fill="${bg}"/><g transform="translate(${960 + shake} 560) scale(${zoom}) translate(-960 -600)">
  <defs><radialGradient id="glow${mood}" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="${glowC}" stop-opacity="${bliss ? 0.35 : worse || desp ? 0.7 : 0.55}"/><stop offset="1" stop-color="${glowC}" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="420" cy="620" rx="60" ry="110" fill="${skinD}"/><ellipse cx="1500" cy="620" rx="60" ry="110" fill="${skinD}"/>
  <path d="M430 520 Q430 1180 960 1180 Q1490 1180 1490 520 Q1490 180 960 170 Q430 180 430 520Z" fill="${skin}"/>
  ${hairX}
  <path d="M400 470 Q380 150 700 110 Q760 40 880 90 Q960 20 1060 80 Q1180 40 1230 120 Q1540 150 1520 470 Q1470 320 1350 300 Q1380 360 1300 330 Q1120 240 960 300 Q860 250 760 320 Q700 260 640 330 Q560 300 470 380 Z" fill="#2a1d17"/>
  ${bliss ? `<path d="M420 560 Q420 120 960 110 Q1500 120 1500 560" fill="none" stroke="${C.leafL}" stroke-width="34" stroke-linecap="round"/><rect x="362" y="520" width="100" height="200" rx="40" fill="${C.leaf}"/><rect x="1458" y="520" width="100" height="200" rx="40" fill="${C.leaf}"/>
    <ellipse cx="700" cy="800" rx="70" ry="38" fill="#e86b7a" opacity="0.45"/><ellipse cx="1220" cy="800" rx="70" ry="38" fill="#e86b7a" opacity="0.45"/>` : ""}
  <path d="M640 430 Q760 390 880 440" stroke="#2a1d17" stroke-width="22" stroke-linecap="round" fill="none" transform="${browL}"/>
  <path d="M1040 440 Q1160 390 1280 430" stroke="#2a1d17" stroke-width="22" stroke-linecap="round" fill="none" transform="${browR}"/>
  ${eye(760, -1)}${eye(1160, 1)}${bags(760)}${bags(1160)}
  <path d="M960 560 Q930 700 900 760 Q940 790 990 770" stroke="${skinD}" stroke-width="10" fill="none" stroke-linecap="round"/>
  ${bliss ? "" : stubble}
  ${mouth}
  ${worse || desp ? `<path d="M1360 330 q-22 40 0 58 q22 -18 0 -58 Z" fill="#8fc6ff" opacity="0.9" transform="translate(0 ${(t * 160) % 120})"/>` : ""}
  <g transform="rotate(${glassTilt} 960 560)">${refl(760, "gl" + mood)}${refl(1160, "gr" + mood)}
  <rect x="610" y="470" width="300" height="190" rx="46" fill="none" stroke="#151a2e" stroke-width="14"/><rect x="1010" y="470" width="300" height="190" rx="46" fill="none" stroke="#151a2e" stroke-width="14"/><path d="M910 540 Q960 515 1010 540" stroke="#151a2e" stroke-width="14" fill="none"/><path d="M610 540 L440 520 M1310 540 L1480 520" stroke="#151a2e" stroke-width="12"/></g></g>
  <rect width="${W}" height="${H}" fill="url(#glow${mood})"/>${bliss ? "" : `<rect width="${W}" height="${H}" fill="url(#vig)"/>`}
  ${o.clock ? sticker(o.clock, 1640, 180, seg(t, 0.1, 0.3), { size: 60, bg: bliss ? C.leaf : C.red, fg: "#fff", rot: 6 }) : ""}
  ${o.cap ? caption(o.cap, seg(t, o.capAt || 0.3, (o.capAt || 0.3) + 0.3)) : ""}`;
}
function scrFail(t, o) { // the screen, close: BUILD FAILED, slammed in
  const k = 1 + 0.18 * (1 - eo(seg(t, 0, 0.18)));
  const flash = 1 - seg(t, 0, 0.12);
  const shake = Math.sin(t * 60) * 8 * (1 - seg(t, 0, 0.3));
  return `<rect width="${W}" height="${H}" fill="#2a0d14"/>
  <g opacity="0.25">${logLines(80, 40, 1760, 22, 3 + o.n, 34)}</g>
  <g transform="translate(${960 + shake} 520) scale(${k}) translate(-960 -520)">
  <rect x="140" y="330" width="1640" height="380" rx="30" fill="${C.red}"/>
  ${txt(o.title || "✕ BUILD FAILED", 960, 540, o.title ? 120 : 170, { w: 600, anchor: "middle", fill: "#fff", mono: true })}
  ${txt(o.sub || ("#" + o.id + "    retry " + o.retry), 960, 640, 56, { anchor: "middle", fill: "#ffd7d7", mono: true })}</g>
  ${o.flaky ? flaky(1720, 860 - Math.abs(Math.sin(t * 12)) * 30, 3, Math.sin(t * 12) * 10) : ""}
  <rect width="${W}" height="${H}" fill="#fff" opacity="${flash * 0.35}"/>`;
}
function scrErr(t, o) { // the screen, closer: one error line in big type
  const z = 1 + 0.08 * eo(seg(t, 0, 0.9));
  const cur = Math.floor(t * 4) % 2;
  return `<rect width="${W}" height="${H}" fill="${C.night}"/>
  <g transform="translate(960 540) scale(${z}) translate(-960 -540)">
  <g opacity="0.22">${logLines(80, -20, 1760, 24, 1 + t * 1.2, 34)}</g>
  <rect x="0" y="400" width="${W}" height="250" fill="#2a0d14" opacity="0.92"/>
  ${txt(o.l1, 100, 505, 76, { mono: true, fill: "#ff8a8a", w: 500 })}
  ${txt(o.l2 + (cur ? "▌" : ""), 100, 600, 60, { mono: true, fill: "#ffd7d7" })}</g>`;
}
function s1bB(t, screen) { // 3.4 s, in seconds: Fištrónek flies in through the window and says hello
  const f = 1 - Math.pow(1 - seg(t, 0, 1.6), 2);
  const x = 120 + (1660 - 120) * f, y = 200 + (470 - 200) * f - Math.sin(f * Math.PI) * 120;
  const w = 90 + 170 * f;
  const landed = t >= 1.6;
  const bird = landed ? crow("main", 1630, 806 - 300 * 0.925 + 10, 300) : flyingCrow(x, y, w, Math.abs(Math.sin(t * 16)));
  const cap = seg(t, 0.3, 0.6);
  const calm = 1 - eo(seg(t, 1.6, 2.6));
  return s1(t + 2.6, { screen, droop: Math.sin(t * 47) * 4 * calm, dx: Math.sin(t * 53) * 6 * calm, extra: `${bird}<g opacity="${cap}">${caption("Don't worry, Fištrónek will help you.", 1)}</g>` });
}
function scrPR(t, o) { // a huge AI pull request
  const z = 1 + 0.06 * eo(seg(t, 0, 0.8)); const n = Math.floor(2847 * eo(seg(t, 0, 0.5)));
  return `<rect width="${W}" height="${H}" fill="${C.night}"/><g transform="translate(960 540) scale(${z}) translate(-960 -540)">
  <rect x="260" y="200" width="1400" height="620" rx="26" fill="${C.panel}" stroke="${C.line}" stroke-width="4"/>
  ${txt("Pull request #812 · written by AI", 330, 300, 46, { fill: C.muted })}
  ${txt("+" + n.toLocaleString("en-US") + " lines", 330, 520, 170, { mono: true, fill: C.leafL, w: 500 })}
  ${txt("41 files · 0 tests", 330, 640, 56, { fill: C.ink })}</g>`;
}
function scrStamp(t, o) { // LGTM stamped without reading
  const k = back(seg(t, 0.05, 0.35));
  return `<rect width="${W}" height="${H}" fill="${C.night}"/>
  <g opacity="0.25">${txt("+2,847 lines", 960, 520, 170, { mono: true, fill: C.leafL, anchor: "middle" })}</g>
  <g transform="translate(960 540) rotate(-10) scale(${0.4 + 0.6 * k})" opacity="${clamp(k * 3)}"><rect x="-430" y="-170" width="860" height="340" rx="36" fill="none" stroke="${C.leafL}" stroke-width="20"/>
  ${txt("LGTM", 0, 40, 210, { w: 600, anchor: "middle", fill: C.leafL })}${txt(o.sub, 0, 130, 52, { anchor: "middle", fill: C.leafL })}</g>`;
}
function scrWait(t, o) { // a pipeline that takes forever
  const p = clamp(o.from + (o.to - o.from) * seg(t, 0, 1));
  const spin = (t * 6) % (2 * Math.PI);
  return `<rect width="${W}" height="${H}" fill="${C.night}"/>
  ${txt("Pipeline running…", 960, 330, 76, { anchor: "middle", fill: C.ink, w: 600 })}
  <rect x="260" y="420" width="1400" height="70" rx="35" fill="#151c3a" stroke="${C.line}" stroke-width="4"/><rect x="266" y="426" width="${1388 * p}" height="58" rx="29" fill="${C.yellow}"/>
  ${txt(o.min + " min", 960, 640, 150, { mono: true, anchor: "middle", fill: o.red ? "#ff8a8a" : "#fff", w: 500 })}
  <g transform="translate(1590 330) rotate(${spin * 57.3})"><circle r="34" fill="none" stroke="${C.line}" stroke-width="10"/><path d="M0 -34 A34 34 0 0 1 34 0" stroke="${C.yellow}" stroke-width="10" fill="none" stroke-linecap="round"/></g>
  ${txt(o.sub || "", 960, 760, 48, { anchor: "middle", fill: C.muted })}`;
}
// The fix (a variant's fix): pose1 finds it, pose2 fixes it; bg the screen behind (the log
// with its line hot by default); barFail, barPass the bar at the top; found: it ends at the
// cause, the bar says what was found; card the finding (its heading, what, where), cardWidth
// and small its width and small text; cap the two captions.
function fixScene(p, v) { // 3 s, in its progress 0..1: Fištrónek finds it and fixes it; the second half shows the fix
  const second = p >= 0.5;
  const pass = seg(p, 0.8, 0.86);
  const card = eo(seg(p, 0.12, 0.25));
  // the bar starts right of the logo in the corner (frame)
  // a variant that ends at the cause (found) turns the bar to what was found, never to a pass
  const done = v.found
    ? `<rect x="0" y="0" width="${W}" height="96" fill="${C.indigo}"/>${txt("→  " + v.barPass, 300, 64, 44, { w: 600, fill: "#fff", mono: true })}`
    : `<rect x="0" y="0" width="${W}" height="96" fill="${C.leaf}"/>${check(320, 48, 0.5, back(pass))}${txt(v.barPass, 370, 64, 44, { w: 600, fill: "#fff", mono: true })}`;
  const bar = pass > 0 ? done
    : `<rect x="0" y="0" width="${W}" height="96" fill="${C.red}"/>${txt("✕  " + v.barFail, 300, 64, 44, { w: 600, fill: "#fff", mono: true })}`;
  let bird;
  if (!second) bird = crow(v.pose1, 1080, 330, 760);
  else if (v.pose2 === "quarantine") bird = `<g transform="translate(1460 640) scale(${back(seg(p, 0.5, 0.6))}) translate(-430 -400)">${crow("quarantine", 0, 0, 860)}</g>`;
  else bird = `<g transform="translate(1460 640) scale(${back(seg(p, 0.5, 0.6))}) translate(-380 -310)">${crow(v.pose2, 0, 0, 760)}</g>`;
  const dimmed = 1 - 0.6 * pass;
  const bg = v.bg ? v.bg(p) : `<g opacity="${dimmed}">${logLines(110, 110, 1700, 20, v.hot, 34, { hot: v.hot, dim: 0.22 })}</g>
  <rect x="80" y="${110 + 12}" width="1250" height="60" rx="10" fill="none" stroke="${C.leafL}" stroke-width="5" opacity="${card}"/>`;
  return `<rect width="${W}" height="${H}" fill="${C.night}"/>${bg}${bar}
  <g opacity="${card}" transform="translate(0 ${(1 - card) * 30})"><rect x="110" y="470" width="${v.cardWidth || 900}" height="230" rx="20" fill="${C.panel}" stroke="${C.leaf}" stroke-width="5"/>
  ${txt(v.card[0], 160, 540, 38, { fill: C.leafL, w: 600 })}
  ${txt(v.card[1], 160, 606, 48, { mono: true, fill: "#fff", w: 500 })}
  ${txt(v.card[2], 160, 662, v.small || 32, { fill: C.ink })}</g>
  ${bird}
  <g opacity="${seg(p, 0.04, 0.12)}">${caption(v.cap, 1, { size: 64 })}</g>`;
}
const diffBg = (p) => `<rect x="110" y="140" width="1700" height="300" rx="16" fill="${C.panel}" stroke="${C.line}" stroke-width="3"/>
  ${txt("client/http.py · written by AI", 150, 200, 34, { fill: C.muted })}
  <rect x="150" y="230" width="1100" height="70" fill="#3a1a24"/>${txt("-  resp = client.post(url, verify=False)", 170, 278, 40, { mono: true, fill: "#ff8a8a" })}
  <rect x="150" y="300" width="1100" height="70" fill="#15382a" opacity="${seg(p, 0.55, 0.65)}"/><g opacity="${seg(p, 0.55, 0.65)}">${txt("+  resp = client.post(url)", 170, 348, 40, { mono: true, fill: C.leafL })}</g>
  <rect x="140" y="226" width="1120" height="78" rx="8" fill="none" stroke="${C.leafL}" stroke-width="5" opacity="${eo(seg(p, 0.12, 0.25))}"/>`;
const pipeBg = (p) => {
  const re = eo(seg(p, 0.5, 0.75));
  const rows = [["unit", 2, 0], ["lint", 1, 0], ["api", 6, 1], ["e2e: login", 14, 2], ["e2e: checkout", 18, 2], ["upgrade", 22, 2]];
  return rows.map(([n, d, tier], i) => { const y = 150 + i * 50; const x0 = 420 + (1 - re) * (i * 60) + re * (tier === 0 ? 0 : tier === 1 ? 120 : 260);
    return `${txt(n, 150, y + 32, 30, { mono: true, fill: C.ink })}<rect x="${x0}" y="${y + 8}" width="${d * 38}" height="30" rx="8" fill="${tier === 0 ? C.leaf : tier === 1 ? C.yellow : "#5b6ea8"}" opacity="0.9"/>`; }).join("") +
    `<g opacity="${re}">${txt("tier 1: minutes", 1560, 190, 34, { fill: C.leafL, w: 600 })}${txt("full suite: later", 1560, 400, 34, { fill: C.muted })}</g>`;
};

// ---- the skeleton: the same story in every variant ----
// Each scene: [from, to, render(seconds in it, progress 0..1), label]; a variant replaces the
// quick cuts at the same times, the monitor in the room and the scene of the fix.
const BASE = [
  [0, 1.8, (s) => face(s, "tired", { clock: "03:07", len: 1.8 }), "Tired"],
  [1.8, 2.6, (s) => scrFail(s, { id: "4,812", retry: "3/5", n: 0 }), "BUILD FAILED"],
  [2.6, 3.5, (s) => scrErr(s, { l1: "AssertionError:", l2: "expected 200, got 502" }), "The error"],
  [3.5, 4.2, (s) => scrFail(s, { id: "4,813", retry: "5/5", n: 4, flaky: true }), "Failed again"],
  [4.2, 5.6, (s) => face(s, "worse", { clock: "04:12", len: 1.4, z0: 1.34, dz: 0.1 }), "Worse"],
  [5.6, 6.2, (s) => scrErr(s, { l1: "TimeoutError:", l2: "element #submit not found" }), "Another error"],
  [6.2, 6.7, (s) => scrFail(s, { id: "4,814", retry: "5/5", n: 8, flaky: true }), "Failed again"],
  [6.7, 9.7, (s) => face(s, "desperate", { clock: "05:40", len: 3, z0: 1.3, dz: 0.18, cap: "You didn't become an engineer for this, did you?", capAt: 0.4 }), "Desperate"],
  [9.7, 13.1, null, "Fištrónek flies in"], // s1bB with the variant's monitor
  [13.1, 16.1, null, "Found and fixed"], // fixScene with the variant's fix
  [16.1, 18.6, (s) => face(s, "bliss", { clock: "10:30", len: 2.5, z0: 1.3, dz: -0.06 }), "Bliss"],
  [18.6, 21.8, (s, p) => s5(p), "End card"],
];
const DUR = 21.8;

// ---- the variants: a different problem and a different fix, one per solution on fistron.io ----
// cuts: the quick cuts that replace the skeleton's at the same times; screen: the monitor in
// the room; fix: the scene of the fix (fixScene); file: the video's name.
const VARIANTS = {
  flaky: {
    file: "B1-flaky",
    cuts: [],
    screen: failedBuild,
    fix: { pose1: "investigating", pose2: "quarantine", hot: 11, cardWidth: 880, small: 34, barFail: "BUILD FAILED   #4,814", barPass: "BUILD PASSED   #4,815",
      card: ["Root cause", "test_checkout is flaky", "failed 3 of its last 5 runs, no code changed"], cap: ["Found it: a flaky test.", "Off to quarantine."] },
  },
  cause: {
    file: "B2-cause",
    cuts: [
      [1.8, 2.6, (s) => scrFail(s, { id: "4,812", retry: "3/5", n: 0 }), "BUILD FAILED"],
      [2.6, 3.5, (s) => scrErr(s, { l1: "AssertionError:", l2: "expected 200, got 502" }), "The error"],
      [3.5, 4.2, (s) => scrFail(s, { id: "4,813", retry: "5/5", n: 4 }), "Failed again"],
      [5.6, 6.2, (s) => scrErr(s, { l1: "tests/test_login.py:42", l2: "same error, third build in a row" }), "The same error"],
      [6.2, 6.7, (s) => scrFail(s, { id: "4,814", retry: "5/5", n: 8 }), "Failed again"],
    ],
    screen: failedBuild,
    // the cause only: its fix from CI is in development on fistron.io, a variant with the fix and its
    // pull request comes when it is available
    fix: { pose1: "investigating", pose2: "lightbulb", hot: 2, found: true, barFail: "BUILD FAILED   #4,814", barPass: "CAUSE FOUND   commit 3f9c2a1",
      card: ["Root cause", "commit 3f9c2a1", "changed the login redirect · tests/test_login.py:42"], cap: ["Found it: commit 3f9c2a1.", "Here is why."] },
  },
  aicode: {
    file: "B3-ai-code",
    cuts: [
      [1.8, 2.6, (s) => scrPR(s, {}), "A huge AI pull request"],
      [2.6, 3.5, (s) => scrErr(s, { l1: "verify=False", l2: "TLS certificate checks: off" }), "TLS off"],
      [3.5, 4.2, (s) => scrStamp(s, { sub: "AI review · 9 s" }), "LGTM unread"],
      [5.6, 6.2, (s) => scrErr(s, { l1: "Ready to merge", l2: "1 approval, 0 questions" }), "Ready to merge"],
      [6.2, 6.7, (s) => scrFail(s, { title: "✕ TLS OFF", sub: "on its way to main", n: 8 }), "On its way to main"],
    ],
    screen: bigPullRequest,
    fix: { pose1: "redpen", pose2: "stamp", bg: diffBg, barFail: "PR #812   1 blocking finding", barPass: "PR #812   fixed, ready for review",
      card: ["Rule 7: never turn off TLS verification", "verify=False", "client/http.py:211 · written by AI"], cap: ["Found it: TLS turned off.", "Caught before merge."] },
  },
  slowci: {
    file: "B4-slow-ci",
    cuts: [
      [1.8, 2.6, (s) => scrWait(s, { from: 0.05, to: 0.2, min: "12" }), "Pipeline at 12 min"],
      [2.6, 3.5, (s) => scrErr(s, { l1: "queued: 37 jobs", l2: "waiting for a runner…" }), "Queued"],
      [3.5, 4.2, (s) => scrWait(s, { from: 0.45, to: 0.6, min: "31" }), "31 min"],
      [5.6, 6.2, (s) => scrWait(s, { from: 0.9, to: 0.99, min: "47", red: true, sub: "your coffee is cold" }), "47 min"],
      [6.2, 6.7, (s) => scrFail(s, { title: "✕ FAILED AT 47 MIN", sub: "one test, the very last one", n: 8 }), "Failed at the end"],
    ],
    screen: slowPipeline,
    fix: { pose1: "investigating", pose2: "conductor", bg: pipeBg, barFail: "PIPELINE   47 min to first feedback", barPass: "FAST FEEDBACK   tier 1 first",
      card: ["Fast Feedback Loop", "fast tests first", "the full suite later · proposed as a pull request"], cap: ["Found it: slow tests first.", "Fast ones now lead."] },
  },
};

/** The scenes of a variant: the skeleton with its cuts, its monitor and its fix. */
function scenesOf(name) {
  const v = VARIANTS[name] || VARIANTS.flaky;
  return BASE.map(([a, b, render, label], i) => {
    const cut = v.cuts.find(([from]) => Math.abs(from - a) < 1e-6);
    if (cut) return cut;
    if (i === BASE.findIndex((s) => s[3] === "Fištrónek flies in")) return [a, b, (s) => s1bB(s, v.screen), label];
    if (i === BASE.findIndex((s) => s[3] === "Found and fixed")) return [a, b, (s, p) => fixScene(p, v.fix), label];
    return [a, b, render, label];
  });
}
const VARIANT = (typeof location !== "undefined" && location.hash.slice(1)) || "flaky";
const SCENES = scenesOf(VARIANT);

// The small logo in the top left corner of every scene but the end card.
const BUG = `<image href="${LOGO}" x="40" y="22" width="214" height="60" opacity="0.92"/>`;

function frame(t) {
  fid = 0;
  const [a, b, render, label] = SCENES.find(([from, to]) => t >= from && t < to) || SCENES[SCENES.length - 1];
  const body = render(t - a, (t - a) / (b - a));
  const bug = label === "End card" ? "" : BUG;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%"><defs><radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs>${body}${bug}</svg>`;
}
if (typeof window !== "undefined") Object.assign(window, { frame, SCENES, DUR, VARIANTS, VARIANT });
