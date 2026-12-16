// Short cuts. Uses the original film's drawing helpers and brand assets.
function shortFrame(seconds, feature = "") {
  if (seconds < 1.8) return frame(seconds);
  if (seconds >= 12) {
    // Let both versions of the tagline land. Keep the final CTA still.
    const u = seconds - 12;
    const pos = u < 1 ? u : u < 2.2 ? 1 : Math.min(3.19, u - 1.2);
    return frame(18.6 + pos);
  }
  const t = seconds - 1.8;
  fid = 0;

  const is = (n) => VARIANT === n;
  const white = C.white,
    grey = "#bbc5e3",
    rose = "#ff9196",
    ink = C.night;
  const label = (s, x, y, z, c = white, center = false, mono = false) =>
    txt(s, x, y, z, {
      w: mono ? 400 : 600,
      fill: c,
      anchor: center ? "middle" : "start",
      ls: mono ? 0 : -z * 0.035,
      mono,
    });
  const mono = (s, x, y, z, c = grey, mid = false) => label(s, x, y, z, c, mid, true);
  const box = (x, y, w, h, r, c, stroke = "none", sw = 3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const group = (x, y, s, b, a = 1, r = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${a}">${b}</g>`;
  const pop = (when, x, y, b, d = 0.34, r = 0) => group(x, y, back(seg(t, when, when + d)), b, 1, r);
  const ring = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const mark = (ok, x, y, s) =>
    group(
      x,
      y,
      s,
      ring(0, 0, 49, ok ? C.leaf : C.red) +
        `<path d="${ok ? "M-23 0 l16 17 31 -35" : "M-18 -18 L18 18 M-18 18 L18 -18"}" fill="none" stroke="white" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  const bob = 8 * Math.sin(t * 4);
  const line = (d, c, w) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const ease = (a, b) => eo(seg(t, a, b));
  const hero = (n, x, y, w) => group(x, y + bob, w / 200, crow(n, -100, -92, 200));
  const rays = (x, y, k) =>
    Array.from({ length: 10 }, (_, i) =>
      group(x, y, 1, line("M0 " + (-125 - k * 115) + " v-55", C.yellow, 14), 1 - k, i * 36),
    ).join("");
  let b =
    box(0, 0, W, H, 0, C.bg) +
    ring(960, 558, 880, C.night) +
    ring(960, 558, 676, "#161f42") +
    ring(960, 558, 473, "#1e2b55");
  const u = t - 4,
    entry = ease(4, 4.52),
    x = -440 + 890 * entry;
  const tag = (s, a = 5.8, width = 792) => window.seriesMode ? "" :
    pop(a, 960, 934, box(-width / 2, -66, width, 132, 66, white) + label(s, 0, 23, 71, ink, true));
  if (t >= 7.7) {
    b += face(t - 7.7, "bliss", { len: 2.5, z0: 1.3, dz: -0.06 });
  } else if (t >= 3.2 && t < 4) {
    const z = 1 + 0.44 * ease(3.2, 3.98);
    b += group(960, 540, z, group(-960, -540, 1, face(t - 3.2, "desperate")));
  } else if (is("migration")) {
    const server = (title) =>
      box(-272, -56, 544, 362, 49, C.panel, grey, 9) +
      mono(title, 0, 44, 65, white, true) +
      box(-230, 80, 460, 189, 29, ink);
    function ducks(n) {
      return Array.from({ length: n }, (_, i) => duck(-146 + i * 146, 232 + bob, 1.51, true)).join("");
    }
    if (u < 0) {
      b += group(397, 369, 1, server("BEFORE")) + group(1510, 369, 1, server("AFTER"));
      b += line("M740 510 H1160 m-65 -65 l65 65 -65 65", grey, 24);
      for (let i = 0; i < 3; i++) {
        const k = seg(t, 0.12 + i * 0.49, 1.26 + i * 0.49),
          f = i === 2 ? seg(k, 0.43, 0.98) : 0;
        b += group(
          543 - i * 146 + 1113 * k - 334 * f,
          593 - 385 * Math.sin(k * Math.PI) + 720 * f * f,
          1,
          duck(0, 0, 1.51, !f),
          1,
          15 * Math.sin(t * 16) + f * 420,
        );
      }
      b += pop(2.26, 1364, 543, label("?", 0, 43, 153, rose, true));
    } else {
      b += hero("investigating", x, 503, 722);
      for (let i = 0; i < 2; i++) {
        const y = 317 + i * 319;
        b += group(
          1197,
          y,
          1,
          box(-370, -134, 740, 268, 40, C.panel, grey) +
            mono(i ? "AFTER" : "BEFORE", -203, 20, 47, white, true) +
            group(119, -174, 0.97, ducks(3 - i)),
        );
        b += pop(4.44 + i * 0.48, 1680, y, mono("" + (3 - i), 0, 55, 147, i ? rose : white, true));
      }
      b += pop(5.18, 1450, 628, mark(false, 0, 0, 1.43));
      b += tag("Migration rehearsal", 5.5);
    }
  } else if (is("audit")) {
    const page =
      box(-93, -123, 186, 246, 14, white) +
      [0, 1, 2, 3, 4].map((i) => box(-68, -86 + 33 * i, i === 4 ? 66 : 132, 13, 5, "#8595bc")).join("");
    if (u < 0) {
      b += duck(945, 906 + 564 * seg(t, 1.35, 2.2), 5.1, false);
      for (let i = 0; i < 50; i++) {
        const k = seg(t, i * 0.048, 0.61 + i * 0.048);
        b += group(
          260 + ((i * 431) % 1430),
          -192 + (1130 - Math.floor(i / 7) * 93) * k * k,
          1.12,
          page,
          1,
          i * 97 + 240 * k,
        );
      }
      b += group(
        960,
        160,
        1,
        box(-480, -94, 960, 173, 38, ink) + label("Audit tomorrow.", 0, 35, 110, white, true),
        1 - ease(1.3, 1.63),
      );
      b += group(960, 1440 - 872 * back(seg(t, 2.32, 2.93)), 1, duck(0, 0, 3.8, false), 1, -24);
    } else {
      b += hero("stamp", x, 515, 695);
      const k = ease(4.44, 5.65);
      for (let i = 0; i < 14; i++) {
        const a = i * 2.39;
        b += group(
          1310 + 366 * Math.cos(a) * (1 - k),
          487 + 260 * Math.sin(a) * (1 - k) - i * 3,
          1 + k * 0.59,
          page,
          1,
          95 * Math.sin(a) * (1 - k),
        );
      }
      b += pop(
        5.35,
        1310,
        500,
        box(-336, -47, 672, 329, 32, "#647db6", white, 7) + label("ISO 27001", 0, 140, 84, white, true),
      );
      b += pop(
        5.78,
        1614,
        735,
        ring(0, 0, 108, C.indigo) + line("M-66 16 q86 -108 52 -21 t30 6 q20 -33 42 -10", white, 9),
        0.29,
        -10,
      );
      b += tag("Signed audit evidence", 5.93);
    }
  } else if (is("tokens")) {
    const robot = (xx, yy, s, full) =>
      group(
        xx,
        yy,
        s,
        line("M0 -160 v-82", grey, 13) +
          ring(0, -242, 26, C.yellow) +
          box(-230, -176, 460, 383, 82, "#abbde5") +
          box(-197, -140, 394, 239, 58, ink) +
          [-90, 90]
            .map((i) =>
              full ? line("M" + (i - 29) + " -74 l58 58 m0 -58 l-58 58", rose, 16) : ring(i, -51, 24, white),
            )
            .join("") +
          box(-118, 28, 236, 36, 18, full ? C.red : grey) +
          mono("AI", 0, 181, 70, ink, true),
      );
    const slip = (bad) =>
      box(-182, -44, 364, 88, 18, bad ? "#632339" : "#293863", grey, 4) +
      mono(bad ? "ERROR" : "LOG", 0, 20, 59, bad ? rose : white, true);
    if (u < 0) {
      const k = seg(t, 0, 2.36);
      b += robot(1354, 509 + bob, 1 + 0.67 * k, k > 0.88);
      for (let i = 0; i < 13; i++) {
        const p = seg(t + 0.48, i * 0.145, 1.01 + i * 0.145);
        if (p < 1)
          b += group(
            -180 + 1491 * p,
            574 + 118 * Math.sin(p * 8) * (1 - p),
            1 - 0.76 * p,
            slip(i === 6),
            1,
            12 * Math.cos(p * 8),
          );
      }
      b += pop(2.19, 411, 516, mono("$$$", 0, 90, 246, rose, true), 0.35, -11);
    } else {
      b += hero("broom", x, 504, 677) + robot(1536, 490 + bob, 1, false);
      for (let i = -2; i <= 2; i++) {
        const k = i === 0 ? seg(t, 5.17, 5.98) : seg(t, 4.52, 5.32);
        b += group(
          960 + (i ? 0 : 575 * k),
          525 + i * 115 + (i ? 1000 * k * k : 12 * k),
          0.93 - (i ? 0 : 0.93 * k),
          slip(!i),
          1,
          i * k * 85,
        );
      }
      b += pop(6, 1726, 651, mark(true, 0, 0, 1.48)) + tag("Fewer AI tokens", 5.95);
    }
  } else if (is("flaky")) {
    // The test result is a seesaw. The gremlin loses his ride.
    const p = Math.min(t, 3.2),
      a = Math.cos((p * Math.PI) / 0.64),
      fall = ease(4.35, 5.25);
    if (u < 0) {
      b += mono("test_checkout", 960, 205, 68, grey, true);
      b += '<path d="M960 630 L824 913 H1096 Z" fill="#6271a4"/>';
      b += group(
        960,
        651,
        1,
        box(-687, -28, 1374, 56, 28, grey) +
          mark(true, -535, -156, 2.52) +
          mark(false, 535, -156, 2.52) +
          ring(0, 0, 18, ink),
        1,
        13 * a,
      );
      b += flaky(960 + 275 * a, 524 + 75 * a * a - 147 * (1 - a * a), 3, 18 * a);
    } else {
      const k = ease(5.36, 5.68);
      b += hero("investigating", x, 503, 715);
      b += box(836, 694, 833, 39, 19, grey);
      b += flaky(
        901 + 354 * fall,
        561 - 300 * Math.sin(Math.PI * fall) + 12 * Math.sin(13 * t),
        3.25,
        fall * 360 + 10 * Math.sin(17 * t),
      );
      b += group(
        1255,
        -450 + 930 * k,
        1,
        box(-266, -213, 532, 426, 35, "#18244944", grey, 24) +
          [-164, -54, 54, 164].map((i) => line("M" + i + " -199 v402", grey, 15)).join("") +
          box(-294, -245, 588, 46, 15, C.yellow),
      );
      b += pop(5.7, 1535, 334, check(0, 0, 1.66)) + tag("Flaky test isolated");
    }
  } else if (is("aicode")) {
    const paper =
      box(-450, -330, 900, 660, 38, "#e8ebf5") +
      mono("AI   +2,824", 0, -212, 70, ink, true) +
      Array.from({ length: 8 }, (_, i) =>
        i === 4
          ? mono("verify=False", 0, 89, 85, ink, true)
          : box(-354, -150 + i * 54, 380 + i * 41, 20, 10, "#99a5c4"),
      ).join("");
    if (u < 0) {
      b += group(810, 554, 1.15, paper, 1, -5);
      const hit = seg(t, 0.65, 1.15);
      b += pop(
        0.9,
        956,
        597,
        box(-348, -134, 696, 268, 22, "#f8faff", C.indigo, 20) + label("LGTM", 0, 76, 216, C.indigo, true),
        0.19,
        -14,
      );
      b += group(
        1460 - 200 * Math.sin(hit * Math.PI),
        467 + 255 * Math.sin(hit * Math.PI) + bob,
        1,
        duck(0, 0, 5, true),
        1,
        -16 + hit * 25,
      );
      b += mono("00:09", 1510, 731, 87, white, true);
      if (t > 0.92) b += rays(954, 587, ease(0.92, 1.52));
    } else {
      b += group(1326, 506, 0.96, paper);
      b += hero("redpen", x, 506, 803);
      const k = seg(t, 4.6, 5.32);
      b += `<ellipse cx="1326" cy="562" rx="361" ry="81" fill="none" stroke="${C.red}" stroke-width="17" pathLength="1" stroke-dasharray="${k} 1" transform="rotate(-3 1326 562)"/>`;
      b += pop(5.3, 1670, 261, mark(false, 0, 0, 2)) + tag("TLS risk flagged");
    }
  } else if (is("cause")) {
    const error = (n) =>
      box(-235, -179, 470, 358, 37, "#401f34", C.red, 9) +
      mono("#" + n, 0, -83, 51, grey, true) +
      mono("502", 0, 101, 175, rose, true);
    if (u < 0) {
      for (let i = 0; i < 3; i++) {
        const f = seg(t, 0.57 * i, 0.57 * i + 0.43);
        b += group(
          426 + i * 534,
          520 + 18 * Math.sin(t * 5 + i),
          i ? back(f) : 1,
          error(4812 + i),
          1,
          (i - 1) * 8,
        );
      }
      const k = seg(t, 1.65, 2.33);
      b += group(-180 + 1160 * back(k), 994, 1, duck(0, 0, 3.8, false), 1, 9 * Math.sin(t * 15));
      b += pop(2.4, 1370, 893, label("502?", 0, 0, 90, white, true), 0.24, -9);
    } else {
      const pos = 1340,
        k = ease(4.35, 5.24);
      b += hero(t < 5.43 ? "investigating" : "lightbulb", x, 479, 767);
      for (let i = 0; i < 3; i++) {
        const xx = pos + (i - 1) * 385;
        b += line("M" + xx + " 335 L" + (xx + (pos - xx) * k) + " " + (335 + 271 * k), grey, 10);
        b += group(xx, 279, 0.68, error(4812 + i));
      }
      b +=
        pop(
          5.1,
          pos,
          635,
          box(-428, -128, 856, 256, 33, C.panel, C.yellow, 8) +
            mono("3f9c2a1", 0, -5, 98, white, true) +
            mono("login redirect", 0, 80, 54, grey, true),
        ) + tag("Root cause found");
    }
  } else {
    // One tiny failing check, stuck behind the slow suite.
    const timer = (x, y, r, p) =>
      group(
        x,
        y,
        r,
        ring(0, 0, 100, grey) +
          ring(0, 0, 89, ink) +
          group(0, 0, 1, line("M0 0 V-71", white, 10), 1, p * 360) +
          line("M0 0 L-38 -18", white, 12) +
          ring(0, 0, 11, C.yellow),
      );
    const suite = box(-288, -102, 576, 204, 36, "#42558c") + label("Full suite", 0, 32, 89, white, true);
    if (u < 0) {
      const k = seg(t, 0, 2.04);
      b +=
        timer(445, 415, 2.25, k * 4) +
        mono(String(Math.floor(47 * k)).padStart(2, "0") + ":00", 1117, 527, 271, white, true);
      b += box(248, 741, 1424, 50, 25, C.line) + box(248, 741, 1424 * (0.1 + 0.9 * k), 50, 25, C.yellow);
      if (t <= 2.05) b += group(363 + 1178 * k, 741, 1, duck(0, 0, 2.3, true), 1, Math.sin(t * 27) * 8);
      b += pop(2.02, 1560, 755, mark(false, 0, 0, 2.49), 0.25);
      if (t > 2.05)
        b += group(
          1541 + 174 * ease(2.05, 2.7),
          741 - 324 * Math.sin(Math.PI * seg(t, 2.05, 2.7)) + 550 * seg(t, 2.05, 2.7),
          1,
          duck(0, 0, 2.3, false),
          1,
          720 * seg(t, 2.05, 2.7),
        );
    } else {
      const k = seg(t, 4.86, 6.12),
        leap = Math.sin(k * Math.PI);
      b += hero("conductor", x, 493, 750) + line("M860 693 H1800", grey, 10);
      b += group(1164 + 318 * k, 580, 1, suite);
      const dx = 1636 - 633 * k,
        dy = 569 - 318 * leap;
      b += group(dx, dy, 1, mark(false, 0, 0, 2.02) + duck(0, -95, 2.08, true), 1, -16 * leap);
      b += pop(6.14, 1000, 553, rays(0, 0, ease(6.14, 6.7)));
      if (feature) {
        b += pop(4.12, 960, 934,
          box(-485, -72, 970, 144, 72, white) +
          '<image href="../logo/fistron-mark.svg" x="-428" y="-42" width="84" height="84"/>' +
          label(feature, 53, 23, 71, ink, true));
        // The failure is visible while the rest of the suite is still running.
        const running = ease(6.14,6.38);
        const progress = 0.12 + 0.59 * seg(t,6.14,7.7);
        b += group(1482,740,1,box(-280,-10,560,20,10,C.line)+
          box(-280,-10,560*progress,20,10,C.yellow),running);
        const trace = seg(t,6.22,7.13);
        b += `<g opacity="${trace > 0 ? 1 : 0}"><path d="M985 699 Q985 778 902 778 H788 Q703 778 703 706" fill="none" stroke="${white}" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="${trace} 1"/></g>`;
        b += pop(7.08,703,706,line("M-26 20 L0 -10 L26 20",white,12),.20);
      } else b += tag("Fast checks first", 6.18);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><defs><radialGradient id="vig"><stop stop-opacity="0"/><stop offset="1" stop-opacity=".35"/></radialGradient></defs>${b}${BUG}</svg>`;
}
window.show = (t) => {
  s.innerHTML = shortFrame(t);
};

// Pilot timeline. Keep the approved short cuts available separately.
function pilotFrame(t) {
  if (t < 10.4) {
    // Stretch just the action so the audience can follow the early result.
    const time = t < 5.8 ? t : 5.8 + (t - 5.8) * 3.7 / 4.6;
    return shortFrame(time, "E2E Fast Feedback Loop");
  }
  if (t < 12.9) return shortFrame(9.5 + (t - 10.4));
  return platformEnd(t - 12.9);
}

function platformEnd(t) {
  // The descriptor stays with the logo through the whole mission and CTA.
  const lift = seg(t, 0.97, 1.82);
  const offset = 246 * (1 - lift * lift * (3 - 2 * lift));
  const reveal = eo(seg(t, 0.2, 0.64));
  const platform = txt("Assurance as a Platform (AaaP)", 960, 354 + 14 * (1 - reveal), 53,
    { anchor: "middle", fill: C.ink, ls: -0.5, op: reveal });
  // Pause before the mission and again before "engineering" becomes "your".
  const pos = t < 0.38 ? t : t < 1.4 ? 0.38 : t < 2.12 ? t - 1.02 :
    t < 3.75 ? 1.1 : Math.min(3.19, 1.1 + (t - 3.75) * 0.85);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">${s5(pos / 3.2, platform, offset)}</svg>`;
}
