// The short-film clock is shared with the pilot.
window.seriesMode = true;
const legacy = ["flaky", "cause", "migration", "aicode", "audit", "tokens", "slowci"];
const measure = document.createElement("canvas").getContext("2d");
const wrapSVG = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">${body}</svg>`;
function seriesFrame(f, [id, title, pose, status, showStatus = true]) {
  const shift = id === "shift-left";
  if (shift && f >= shiftLeft.steps.at(-1).end * 30) return pilotFrame((f - (shiftLeft.duration - 21) * 30) / 30);
  const seconds = f / 30;
  if (f < 54 || (f >= 150 && f < 174) || (!shift && f >= 312) || pose === "slowci") {
    let svg = pilotFrame(seconds);
    if (status && f >= 387)
      svg = svg.replace("Start your pilot", "Explore solutions").replace("fistron.io<", "fistron.io/solutions/<");
    return svg;
  }
  const t = f < 150 ? seconds - 1.8 : 4 + (seconds - 5.8) * (shift ? 1 : 3.7 / 4.6);
  fid = 0;
  let body = legacy.includes(pose) ? shortFrame(t + 1.8) : wrapSVG(story(id, pose, t) + BUG);
  let overlay = "";
  if (t >= 4) {
    measure.font = "600 71px 'IBM Plex Sans'";
    const w = measure.measureText(title).width - 2.485 * (title.length - 1);
    const half = Math.ceil(w / 2 + 108);
    overlay += `<g transform="translate(960 934) scale(${back(seg(t, 4.12, 4.46))})"><rect x="${-half}" y="-72" width="${2 * half}" height="144" rx="72" fill="white"/><image href="../logo/fistron-mark.svg" x="${-half + 50}" y="-42" width="84" height="84"/>${txt(title, 53, 23, 71, { w: 600, ls: -2.485, fill: C.night, anchor: "middle" })}</g>`;
  }
  if (status && showStatus)
    overlay += `<rect x="1480" y="35" rx="35" width="398" height="78" fill="${C.yellow}"/>${txt(status, 1679, 89, 44, { anchor: "middle", fill: C.night, w: 600 })}`;
  return body.replace(/<\/svg>$/, overlay + "</svg>");
}

// A small prop library for the silent sketches. Coordinates are in shot space.
function story(id, pose, t) {
  const answer = t >= 4,
    u = answer ? t - 4 : t;
  const white = C.white,
    ink = C.night,
    grey = "#bac7ea",
    blue = "#3e528b",
    gold = C.yellow,
    red = "#ff9396",
    mint = C.leafL;
  const at = (x, y, b, s = 1, r = 0, a = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${a}">${b}</g>`;
  const box = (x, y, w, h, c = ink, r = 26, stroke = "none", sw = 5) =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const path = (d, c = grey, w = 13, fill = "none") =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const text = (s, x, y, z = 64, c = white, code = false) =>
    txt(s, x, y, z, { anchor: "middle", w: code ? 400 : 600, fill: c, mono: code, ls: code ? 0 : -0.03 * z });
  const k = (start, end) => seg(u, start, end),
    e = (a, b) => eo(k(a, b)),
    jump = (a, b) => Math.sin(k(a, b) * Math.PI);
  const pop = (a, x, y, b, s = 1, r = 0) => at(x, y, b, s * back(k(a, a + 0.35)), r);
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const bob = Math.sin(5 * u) * 8;
  const badge = (ok, s = 1) =>
    at(
      0,
      0,
      dot(0, 0, 66, ok ? C.leaf : C.red) +
        path(ok ? "M-33 0 l23 24 44 -49" : "M-23 -23 L23 23 M23 -23 L-23 23", white, 15),
      s,
    );
  const q = (s = 1) => at(0, 0, dot(0, 0, 65, gold) + text("?", 0, 35, 102, ink), s);
  const arrow = path("M-61 0 H61 l-33 -33 M61 0 l-33 33", grey, 13);
  const page = (name, ok) =>
    box(0, 0, 285, 340, white, 25) +
    text(name, 0, -85, 49, ink) +
    repeat(3, (i) => box(-10, -27 + 40 * i, 200 - i * 21, 14, "#95a4c7", 6)) +
    (ok === undefined ? "" : at(80, 113, badge(ok, 0.86)));
  const card = (name, w = 400, h = 180, c = blue, z = 62) => box(0, 0, w, h, c) + text(name, 0, z * 0.34, z);
  const screen = (content, w = 460, h = 340) =>
    box(0, 0, w, h, ink, 27, grey, 9) +
    box(0, -h / 2 + 34, w - 8, 58, blue, 16) +
    repeat(3, (i) => dot(-w / 2 + 36 + i * 29, -h / 2 + 34, 8, white)) +
    at(0, 22, content);
  const bird = (x, y, s = 2.2, r = 0, happy = true) => at(x, y, duck(0, 0, s, happy), 1, r);
  const clock = (p) =>
    dot(0, 0, 111, grey) +
    dot(0, 0, 99, ink) +
    at(0, 0, path("M0 0 V-80", white, 11), 1, 360 * p) +
    path("M0 0 L-45 19", white, 12) +
    dot(0, 0, 10, gold);
  const parcel =
    box(0, 0, 315, 263, "#c28d50", 15) +
    box(0, -2, 64, 259, "#f7dca5", 4) +
    box(0, 0, 315, 12, "#9f6b35", 3) +
    box(0, 42, 158, 87, white, 8) +
    text("v2.0", 0, 61, 51, ink, true);
  const gears =
    repeat(8, (i) => at(0, 0, box(0, -94, 32, 55, grey, 6), 1, i * 45)) + dot(0, 0, 99, grey) + dot(0, 0, 48, ink);
  const rail = (x, y, w, progress) =>
    box(x, y, w, 28, C.line, 14) + box(x - (w * (1 - progress)) / 2, y, w * progress, 28, gold, 14);
  let b =
    box(960, 540, 1920, 1080, C.bg, 0) +
    dot(960, 558, 880, ink) +
    dot(960, 558, 676, "#161f42") +
    dot(960, 558, 473, "#1e2b55");
  if (answer && id !== "shift-left") b += at(-430 + 829 * e(0, 0.52), 478 + bob, crow(pose, -350, -324, 700));
  switch (id) {
    case "shift-left": {
      // The cart crosses the merge line before anyone checks it. Rewind the gate.
      const clockTime = answer ? 5.8 + u : 1.8 + u;
      if (clockTime < shiftLeft.steps[0].start - 1e-6) {
        // Give the line a beat before rewinding. Hold still once the gate lands.
        const rewind = answer ? e(0.4, 1.62) : 0;
        const travel = answer ? 1 - rewind : k(0.1, 2.14);
        const impact = answer ? 0 : k(2.12, 2.38);
        const x = 332 + 1160 * travel;
        b += text(answer ? "This is how." : "Shift-left is easy to say,", 960, 202, 99, white);
        if (!answer) b += pop(1.34, 960, 311, text("hard to do.", 0, 0, 103, gold));
        const belt = 675;
        b += box(960, belt, 1530, 86, blue, 43);
        b += repeat(17, (i) =>
          at(248 + 89 * i, belt, dot(0, 0, 31, ink) + path("M-18 0H18", blue, 9), 1, travel * 1440),
        );
        for (const [i, name] of ["PR", "Merge", "Release"].entries()) {
          const dx = 332 + 580 * i;
          b += text(name, dx, 809, 68, i === 0 && answer ? mint : i === 2 && !answer ? gold : grey);
        }
        // A duck in a delivery cart and a painfully late inspection.
        const gate = 1606 - 1110 * rewind;
        b += path("M" + gate + " 622 v-336 h-203 v336", answer ? mint : grey, 18);
        b += at(gate - 102, 286, card("Check", 258, 91, answer ? C.leaf : blue, 56));
        b += at(
          x,
          606,
          at(0, -75, box(0, 0, 245, 122, "#d79e58", 13) + box(0, 0, 47, 121, "#f7dca5", 4)) +
            repeat(2, (i) => dot(-80 + i * 160, 0, 26, ink) + dot(-80 + i * 160, 0, 13, grey)),
          1,
          -5 * impact,
        );
        b += bird(
          x - 17 - 189 * impact,
          answer ? 476 : 476 - 100 * jump(2.1, 2.5) + 100 * impact,
          1.79,
          -30 * impact + Math.sin(17 * u) * 3 * (answer ? 1 - rewind : 1),
          answer,
        );
        if (!answer) b += pop(2.1, 1608, 520, badge(false, 1.72), 1, -7);
        else {
          b += at(980, 464, path("M-215 0 H215 M-145 -68 L-215 0 L-145 68", gold, 27), 1, 0, e(0.83, 1.19));
          b += pop(1.38, 573, 524, badge(true, 1.25));
        }
        break;
      }
      const step = shiftLeft.steps.findLastIndex((s) => clockTime >= s.start - 1e-6);
      const info = shiftLeft.steps[step],
        t = clockTime - info.start;
      const p = (a, z) => eo(seg(t, a, z)),
        hop = (a, z) => back(seg(t, a, z));
      const poseName = ["redpen", "investigating", "working", "chef", "teacher"][step];
      b += at(377, 508 + bob, crow(poseName, -336, -311, 672), 0.95 + 0.05 * hop(0, 0.35), -3 * (1 - p(0, 0.39)));
      const cx = 1260;
      // A five-stop progress rail. All feature names stay in the same place.
      b += path("M938 116 H1582", blue, 9);
      if (step) b += path("M938 116 H" + (938 + 161 * step), mint, 9);
      for (let j = 0; j < 5; j++)
        b += at(
          938 + 161 * j,
          116,
          dot(0, 0, 39, j < step ? C.leaf : j === step ? gold : blue) +
            (j < step
              ? path("M-16 0 l11 11 22 -24", white, 8)
              : text(String(j + 1), 0, 16, 46, j === step ? ink : white)),
        );
      b += text(info.title, cx, 278, 86);
      const appear = (a, x, y, body) => at(x, y, body, hop(a, a + 0.35));
      const codeLine = (s, y, c = white, z = 71) => text(s, cx, y, z, c, true);
      if (step === 0) {
        b += at(cx, 563, screen("", 1030, 438));
        b += text("PR", cx, 397, 47, white, true);
        b += codeLine("getCart()", 518, red, 83);
        b += path("M1026 491 h" + 464 * p(0.36, 0.75), C.red, 13);
        b += at(cx, 657, text("get_cart()", 0, 0, 83, mint, true), 1, 0, p(0.79, 1.36));
        b += appear(1.4, 1652, 626, badge(true, 1.05));
        b += bird(835, 774 - 34 * Math.abs(Math.sin(t * 5)), 1.57, 5 * Math.sin(t * 6));
      } else if (step === 1) {
        // The cart change lights up its own checks. Other tests stay in the suite.
        b += at(938, 565, card("cart.py", 392, 167, blue, 77));
        b += path("M1136 563 H1325", gold, 11);
        b += at(1240, 565, arrow, 0.81);
        ["Login", "Cart", "Search"].forEach((label, i) => {
          const lit = i === 1,
            y = 389 + 176 * i;
          b += at(
            1539,
            y,
            box(0, 0, 423, 144, lit ? "#194837" : ink, 25, lit ? mint : blue, 6) +
              text(label, lit ? -44 : 0, 26, 71, lit ? white : grey),
            lit ? 1 + 0.055 * Math.sin(Math.PI * seg(t, 0.32, 1.06)) : 1,
          );
        });
        b += bird(
          1145 + 91 * p(0.24, 0.89),
          553 - 88 * Math.sin(Math.PI * seg(t, 0.24, 0.89)),
          1.41,
          12 * Math.sin(10 * t) * (1 - p(1.1, 1.65)),
        );
        b += appear(1.12, 1654, 565, badge(true, 0.8));
      } else if (step === 2) {
        b += at(cx, 566, screen("", 1022, 440));
        b += text("tests/", cx, 397, 47, white, true);
        b += codeLine("test_login.py", 518, grey);
        b += codeLine("test_search.py", 612, grey);
        // Anchor the first character while typing. The complete filename
        // stays in place for the remaining 2.6 seconds.
        const proposed = "test_cart.py",
          n = Math.floor(seg(t, 0.3, 1.4) * proposed.length);
        b += txt(proposed.slice(0, n), cx - 256, 708, 71, { mono: true, fill: mint });
        b += appear(1.4, 1656, 682, card("Draft", 193, 81, blue, 50));
        b += appear(0.1, 873, 690, text("+", 0, 25, 92, mint, true));
      } else if (step === 3) {
        b += at(1525, 560, screen("", 528, 393) + text("Install", 0, -115, 50));
        b += box(1525, 785, 264, 30, grey, 15) + box(1525, 760, 57, 51, grey, 8);
        const m = p(0.33, 1.42),
          done = p(1.46, 1.98);
        b += at(
          936 + 588 * m,
          589 - 166 * Math.sin(Math.PI * m),
          parcel + box(0, 42, 158, 87, white, 8) + text("PR", 0, 64, 65, ink, true),
          (0.96 - 0.4 * m) * (1 - done),
          -10 * Math.sin(Math.PI * m),
        );
        b += at(1515, 674, duck(0, 0, 2.43, true), hop(1.49, 1.95));
        b += appear(1.95, 1720, 688, badge(true, 0.95));
        b += at(963, 780, box(0, 0, 416, 84, gold, 42) + text(info.status, 0, 18, 54, ink));
      } else {
        // Repeated reviewer feedback becomes a proposal, never an automatic policy.
        const fold = p(0.85, 1.63);
        for (let i = 0; i < 3; i++) {
          b += at(
            cx + (i - 1) * 65 * (1 - fold),
            402 + i * 148 + (1 - i) * 148 * fold,
            box(0, 0, 845, 122, blue, 32) +
              path("M-370 55 v24 l41 -24", blue, 5, blue) +
              text("Use snake_case", 0, 23, 66, white, true),
            hop(i * 0.24, i * 0.24 + 0.32),
            0,
            1 - p(1.15, 1.55),
          );
        }
        b += appear(
          1.35,
          cx,
          561,
          box(0, 0, 991, 355, white, 34) +
            text("Proposed rule", 0, -59, 65, ink) +
            box(0, -12, 816, 5, "#c1cde3", 3) +
            text("Use snake_case", 0, 100, 81, ink, true),
        );
        b += appear(1.88, 1663, 426, duck(0, 0, 1.72, true));
      }
      break;
    }
    case "code-review": {
      // Google Engineering Practices: is there a simpler way to write this?
      if (!answer) {
        const lines = ["if ready:", "    return True", "else:", "    return False"];
        const code = lines
          .map((s, i) =>
            txt(s.trim(), -408 + (i % 2) * 134, -126 + i * 108, 78, { mono: true, fill: i % 2 ? white : gold }),
          )
          .join("");
        b += at(609, 539, screen(code, 1004, 630) + text("ready: bool", 0, -264, 46, white, true));
        // A needlessly long trip for a boolean.
        const track =
          "M1220 790 H1680 Q1790 790 1790 680 Q1790 570 1680 570 H1320 Q1210 570 1210 460 Q1210 350 1320 350 H1760";
        b += path(track, blue, 28) + path("M1712 302 L1760 350 L1712 398", grey, 24);
        const f = k(0.02, 2.38) * 5;
        let x,
          y,
          flip = false;
        if (f < 1) {
          x = 1220 + 460 * f;
          y = 790;
        } else if (f < 2) {
          x = 1680 + 110 * Math.sin(Math.PI * (f - 1));
          y = 680 + 110 * Math.cos(Math.PI * (f - 1));
          flip = f > 1.5;
        } else if (f < 3) {
          x = 1680 - 360 * (f - 2);
          y = 570;
          flip = true;
        } else if (f < 4) {
          x = 1320 - 110 * Math.sin(Math.PI * (f - 3));
          y = 460 + 110 * Math.cos(Math.PI * (f - 3));
          flip = f < 3.5;
        } else {
          x = 1320 + 352 * (f - 4);
          y = 350;
        }
        b += at(
          x,
          y - 14 - 14 * Math.abs(Math.sin(u * 19)),
          '<g transform="scale(' + (flip ? -1 : 1) + ' 1)">' + duck(0, 0, 1.8, false) + "</g>",
          1,
          Math.sin(17 * u) * 8,
        );
        b += pop(2.31, 1483, 175, q(0.89), 1, -9);
      } else {
        const cx = 1283,
          cy = 443;
        b += text("Google’s review practices", cx, 211, 65);
        const folded = e(0.69, 1.09);
        const code = ["if ready:", "return True", "else:", "return False"]
          .map((s, i) =>
            at(
              -360 + (i % 2) * 113,
              (-104 + i * 77) * (1 - 0.18 * folded),
              txt(s, 0, 0, 59, { mono: true, fill: i % 2 ? white : gold }),
              1,
              0,
              1 - folded,
            ),
          )
          .join("");
        const replacement = pop(1.13, 0, 15, text("return ready", 0, 0, 90, mint, true), 1);
        b += at(cx, cy + 4, screen(code + replacement, 991, 405) + text("ready: bool", 0, -152, 46, white, true));
        b += path("M845 767 H1729", grey, 14) + path("M1688 729 L1729 767 L1688 805", grey, 14);
        const travel = k(1.25, 2.61);
        b += bird(875 + 728 * travel, 757 - 53 * Math.sin(Math.PI * travel), 1.46, 7 * Math.sin(travel * 24));
        b += pop(2.63, 1723, 505, badge(true, 0.96));
      }
      break;
    }
    case "documentation-from-code": {
      // One blank README falls behind the code, tests and pipeline.
      const sheet = (w, h) =>
        box(0, 0, w, h, white, 37) +
        text("README.md", 0, -h / 2 + 92, 58, ink, true) +
        box(0, -h / 2 + 133, w - 110, 6, "#d4daed", 3);
      if (!answer) {
        const tags = ["Code", "Tests", "CI"];
        for (let i = 0; i < 3; i++) {
          const a = i * 0.46;
          b += at(
            487 - 796 * (1 - e(a, a + 0.41)),
            327 + 214 * i,
            card(tags[i], 530, 163, blue, 80) + pop(a + 0.28, 201, 0, badge(true, 0.79)),
            1,
            (i - 1) * 3,
          );
        }
        b += at(
          1376,
          521,
          sheet(777, 704) +
            text("TODO", 0, 5, 129, ink, true) +
            repeat(3, (i) => box(-39 + i * 8, 105 + i * 52, 539 - 73 * i, 20, "#d4daed", 10)),
        );
        const nap = e(0.76, 1.51);
        b += bird(1311, 869 + 7 * Math.sin(u * 7), 2.82, -17 * nap, false);
        b += repeat(3, (i) =>
          pop(1.1 + 0.36 * i, 1480 + 80 * i, 782 - i * 62 + bob, text("z", 0, 0, 63 + i * 23, blue), 1, 11),
        );
      } else {
        // Show a proposed edit grounded in a concrete CI change.
        const code =
          box(0, 0, 920, 130, ink, 28, blue) +
          text("CI", -352, 23, 59, grey, true) +
          text("retries: 2", 65, 28, 75, gold, true);
        b += at(1296, 222, code);
        const phrase = "Retry twice on failure.";
        const end = Math.floor(phrase.length * k(1.02, 2.35));
        const doc =
          sheet(930, 418) +
          txt(phrase.slice(0, end), -396, 38, 64, { fill: ink, w: 600, ls: -1.6 }) +
          box(-136, 110, 514 * e(2.14, 2.69), 17, "#bcc6de", 8) +
          box(-202, 155, 382 * e(2.34, 2.88), 17, "#d4daed", 8);
        b += at(1296, 585 + 105 * (1 - e(0.45, 1.02)), doc, 1, 0, e(0.45, 0.87));
        b += at(1296, 330, arrow, 0.5, 90, e(0.18, 0.73));
        b += pop(2.64, 1616, 719, box(0, 0, 254, 96, gold, 48) + text("Draft", 0, 20, 61, ink));
      }
      break;
    }
    case "end-to-end": {
      // A successful build still leaves a hole in the chain of evidence.
      const start = answer ? 919 : 410,
        step = answer ? 375 : 553,
        y = answer ? 465 : 572;
      const bridge = answer ? e(0.54, 1.42) : 0;
      b += path("M" + start + " " + y + " h" + step * 2, grey, 18);
      for (let i = 0; i < 3; i++) {
        const x = start + i * step;
        b += at(
          x,
          y,
          card(["Code", "Tests", "Proof"][i], 310, 200, i === 1 && !answer ? C.line : blue),
          1,
          i === 1 ? 10 * (1 - bridge) : 0,
        );
        b += pop(0.16 + i * 0.52, x, y + 106, i === 1 && !answer ? q() : badge(true));
      }
      if (!answer)
        b += bird(
          408 + 538 * e(0.35, 1.65),
          466 - 230 * jump(0.35, 1.65) + 820 * k(1.63, 2.38) ** 2,
          2.7,
          k(1.65, 2.35) * 425,
        );
      else b += bird(920 + 747 * k(0.36, 2.55), 368 - 116 * Math.abs(Math.sin(k(0.36, 2.55) * Math.PI * 2)), 1.9);
      break;
    }
    case "pr-installation": {
      if (!answer) {
        b +=
          at(493, 520, screen(text("CI", 0, 42, 106) + at(147, 8, badge(true)), 577, 400)) +
          at(973, 536, arrow) +
          at(1446, 520, screen(text("Install", 0, 27, 82), 556, 401));
        const v = k(0.38, 1.52);
        b += at(447 + 985 * v, 320 - 154 * Math.sin(v * Math.PI) + 220 * v, parcel, 0.63, 360 * v);
        b +=
          pop(1.56, 1444, 536, badge(false, 1.95)) +
          bird(
            1440 + 283 * e(1.53, 2.5),
            300 - 105 * jump(1.53, 2.34) + 618 * k(1.53, 2.63),
            2.3,
            453 * k(1.53, 2.63),
          );
      } else {
        b += at(
          1310,
          434,
          screen(
            text("PR #42", 0, -129, 60) +
              at(-202, 17, parcel, 0.66) +
              at(0, 17, arrow, 0.7) +
              text("v1 → v2", 217, 39, 59, white, true),
            941,
            558,
          ),
        );
        b +=
          rail(1310, 593, 705, e(0.32, 2.25)) +
          pop(1.72, 1108, 527, badge(true, 0.86)) +
          pop(2.24, 1520, 527, badge(true, 0.86)) +
          pop(2.47, 1310, 796, text("Install + upgrade", 0, 0, 58));
      }
      break;
    }
    case "platform-partners": {
      if (!answer) {
        b += at(960, 517, screen(text("Deploy", 0, 40, 81), 550, 406));
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + 0.63 + u * 1.55;
          b += at(
            960 + 658 * Math.cos(a),
            555 + 340 * Math.sin(a),
            card(["QA", "Audit", "Logs", "CI"][i], 261, 126, blue, 57),
            1,
            9 * Math.sin(a),
          );
        }
        b += bird(960, 940, 2.4, 32 * Math.sin(10 * u), false);
      } else {
        b += at(
          1300,
          469,
          screen(
            text("Your platform", 0, -140, 67) +
              at(-220, 27, card("Deploy", 343, 181)) +
              pop(0.8, 187, 27, card("Assurance", 391, 181, blue, 59)) +
              pop(1.54, 352, 103, badge(true)),
            1017,
            593,
          ),
        );
        b += bird(1085 + 344 * e(1, 2.26), 701 - 34 * jump(1, 2.26), 1.7);
      }
      break;
    }
    case "manual-verification": {
      if (!answer) {
        b += at(924, 535, screen(card("Click", 420, 171, blue, 86), 920, 573));
        const z = Math.abs(Math.sin(7 * u));
        b += bird(1020, 599 - 193 * z, 3.8, 19 * z);
        b +=
          text("× " + (1 + Math.floor((u * 7) / Math.PI)), 1548, 595, 128, gold, true) +
          pop(1.65, 611, 315, q(1.23));
      } else {
        b += at(1086, 460, page("#42"), 1.38);
        for (let i = 0; i < 3; i++) b += pop(0.45 + i * 0.36, 1175, 421 + 55 * i, badge(true, 0.4));
        b +=
          pop(1.4, 1350, 459, arrow, 0.72) +
          pop(1.76, 1603, 465, at(0, 0, gears, 1, u * 67) + text("Replay", 0, 194, 61)) +
          pop(2.45, 1688, 539, badge(true, 0.79));
      }
      break;
    }
    case "happy-path-story": {
      const y = answer ? 489 : 619,
        x = answer ? 923 : 414,
        dx = answer ? 365 : 542;
      for (let i = 0; i < 3; i++) {
        if (i < 2) b += at(x + dx * (i + 0.5), y, arrow, answer ? 0.49 : 0.9);
        const waiting = i === 1 && !answer;
        b += at(
          x + dx * i,
          y,
          waiting ? q(1.4) : card(["Cart", "Pay", "Order"][i], answer ? 273 : 352, 169, blue, answer ? 59 : 74),
        );
        if (answer) b += pop(0.51 + i * 0.72, x + dx * i, y + 109, badge(true, 0.75));
      }
      const v = answer ? k(0.44, 1.99) : k(0.26, 1.58);
      b += bird(
        x + dx * v * (answer ? 2 : 1),
        y - 84 - 90 * Math.abs(Math.sin(v * Math.PI * (answer ? 2 : 1))),
        2.1,
        answer ? 0 : 22 * Math.sin(15 * u),
        answer,
      );
      if (!answer) b += pop(1.57, 967, 232, text("Test?", 0, 0, 100));
      else b += pop(2, 1287, 222, text("Test story", 0, 45, 73));
      break;
    }
    case "continuous-verification": {
      if (!answer) {
        b +=
          at(475, 531, screen(text("My machine", 0, 20, 65), 591, 389)) +
          pop(0.12, 673, 680, badge(true, 1.48)) +
          at(955, 522, arrow);
        b +=
          at(1437, 530, screen(text("Customer", 0, 20, 70), 607, 389)) + pop(1.1, 1643, 688, badge(false, 1.55));
        b += bird(313 + 1044 * e(0.4, 1.39), 338 - 119 * jump(0.4, 1.39), 2.31, 26 * Math.sin(u * 11), u < 1.2);
      } else {
        b += text("Customer staging", 1292, 226, 75);
        for (let i = 0; i < 3; i++) {
          let xx = 921 + 363 * i;
          b +=
            at(xx, 440, screen(text(["A", "B", "C"][i], 0, 18, 89), 297, 249)) +
            pop(0.6 + i * 0.43, xx + 94, 534, badge(true, 0.78));
          b += at(
            xx + (1280 - xx) * e(1.58, 2.53),
            647 + 39 * e(1.58, 2.53),
            page("Signed", true),
            0.56,
            0,
            e(1.46, 1.8),
          );
        }
      }
      break;
    }
    case "resilience": {
      if (!answer) {
        b +=
          at(535, 532, card("Backup", 557, 310, blue, 91)) +
          pop(0.2, 736, 673, badge(true, 1.33)) +
          at(961, 522, arrow) +
          at(1394, 532, card("Restore", 570, 310, blue, 91));
        b += at(1593, 685, clock(u * 1.65), 1.1) + pop(1.9, 1382, 296, q(1.39));
        b += bird(409, 379, 2.66, 9 * Math.sin(u * 6));
      } else {
        b += at(1007, 470, clock(Math.min(2.7, u) * 0.74), 1.46) + at(1494, 459, screen("", 511, 404));
        const v = e(0.58, 2.18);
        b +=
          at(1494, 586, bird(0, 0, 2.99), v) + rail(1494, 613, 387, v) + pop(2.18, 1694, 608, badge(true, 1.22));
        b += text("Restore drill", 1282, 765, 63);
      }
      break;
    }
    case "supplier-acceptance": {
      if (!answer) {
        b += at(960, 677, parcel, 1.66, 6 * Math.sin(14 * u)) + text("Delivery", 962, 225, 104);
        b +=
          at(960, 456 - 110 * e(0.91, 1.44), q(), 1.43 * back(k(0.91, 1.44))) +
          bird(970 + 502 * e(1, 2.13), 493 - 275 * jump(1, 2.13) + 340 * k(1, 2.13), 2.17, 360 * k(1, 2.13));
      } else {
        b += at(1015, 459, parcel, 1.33);
        b +=
          pop(0.48, 1552, 354, page("Tests", true), 0.86, 7) +
          pop(1.12, 1466, 483, page("Proof", true), 0.97, -8) +
          pop(2, 1299, 713, card("Accepted", 499, 119, C.leaf, 65), 1, -5);
      }
      break;
    }
    case "sovereignty": {
      const cloud =
        dot(-109, 0, 90, grey) +
        dot(0, -54, 125, grey) +
        dot(119, 0, 90, grey) +
        box(0, 44, 260, 92, grey) +
        text("AI", 0, 25, 100, ink);
      if (!answer) {
        b += at(439, 550, screen(text("</>", 0, 30, 119, mint, true), 529, 411)) + at(1503, 560, cloud, 1.43);
        for (let i = 0; i < 3; i++) {
          let p = k(0.16 + i * 0.43, 1.54 + i * 0.43);
          b += at(
            482 + 913 * p,
            514 - 218 * Math.sin(p * Math.PI),
            page(["Code", "Data", "Logs"][i]),
            0.5,
            25 * p,
          );
        }
        b += pop(1.71, 985, 720, q(1.52)) + bird(430, 343, 2.31, 15 * Math.sin(u * 7), false);
      } else {
        b += box(1279, 465, 1032, 587, ink, 61, grey, 9) + text("Your network", 1279, 290, 64);
        b += at(1009, 511, page("Data"), 0.89) + at(1529, 500, cloud, 0.91);
        b += pop(0.48, 1266, 512, arrow, 0.87) + pop(1.3, 1290, 701, card("Local AI", 351, 97, blue, 56));
        b += pop(1.84, 1715, 708, badge(true, 1.12));
      }
      break;
    }
    case "developer-assistant": {
      const bubble = (s, c, w) =>
        box(0, 0, w, 168, c, 49) + path("M-128 67 l-40 55 96 -53", c, 7, c) + text(s, 0, 22, 67);
      if (!answer) {
        b += at(649, 309, bubble("Why did CI fail?", blue, 722));
        for (let i = 0; i < 3; i++)
          b += pop(
            0.38 + i * 0.63,
            1168 + i * 59,
            501 + i * 171,
            bubble(["The cache?", "The moon?", "The duck?"][i], ["#604267", "#753754", "#984457"][i], 636),
            1,
            3 * i,
          );
        b += bird(477, 906, 4.27, 19 * Math.sin(6 * u), false) + pop(1.85, 729, 626, q(1.29));
      } else {
        b += at(1305, 374, bubble("Login timeout", blue, 767));
        b += path("M1118 487 V626 H1197", grey, 10);
        b += pop(0.89, 1469, 626, card("ci.log:42", 552, 155, ink, 77));
        b += pop(1.76, 1209, 629, badge(true, 0.82));
      }
      break;
    }
    case "code-review-rules": {
      if (!answer) {
        for (let i = 0; i < 3; i++) {
          const y = 275 + i * 244;
          b += pop(
            i * 0.39,
            957,
            y,
            card(["getUser", "get_user", "GET_USER"][i], 763, 167, blue, 89),
            1,
            (i - 1) * 6,
          );
          if (i === 2) b += pop(1.62, 1426, 740, q(1.2));
        }
        b += bird(369, 821, 3.8, 24 * Math.sin(u * 6), false);
      } else {
        b += at(
          1287,
          448,
          screen(
            text("Team rule", 0, -116, 58, grey) +
              text("getUser", 0, 9, 83, red, true) +
              text("get_user", 0, 159, 83, mint, true),
            963,
            585,
          ),
        );
        b += pop(0.58, 1611, 456, badge(false, 0.84)) + pop(1.69, 1611, 603, badge(true, 0.84));
        b += box(1287, 445, 401 * e(0.42, 1.02), 12, C.red, 5);
      }
      break;
    }
    case "become-a-developer": {
      const code = screen(
        text("AI", 0, -115, 65, grey) +
          repeat(5, (i) => box(-93 + (i % 3) * 51, -53 + i * 48, 354 + i * 36, 23, i === 2 ? gold : grey, 11)),
        829,
        507,
      );
      if (!answer) {
        b += at(727, 532, code, 1.19) + bird(1483, 810, 4.2, 15 * Math.sin(u * 6), false);
        b += pop(0.33, 1400, 398, q()) + pop(0.88, 1589, 291, q(1.28)) + pop(1.44, 1722, 467, q(0.84));
      } else {
        b += at(1106, 413, code, 0.82);
        b += pop(0.61, 1544, 447, arrow, 0.82) + pop(1.08, 1709, 441, page("Test", true), 0.76);
        b += pop(1.9, 1293, 731, text("Line 3 → test_login", 0, 0, 61, white, true));
      }
      break;
    }
    case "measurable-quality": {
      if (!answer) {
        b += text("Faster?", 606, 317, 100) + text("Better?", 1348, 316, 100);
        for (let i = 0; i < 2; i++) {
          b += at(608 + i * 735, 643, clock(Math.sin(7 * u + i * 3) * 0.33), 1.69);
          b += pop(1.3 + i * 0.3, 737 + i * 735, 771, q(1.02));
        }
        b += bird(976, 906, 2.1, 24 * Math.sin(8 * u), false);
      } else {
        b += box(1289, 475, 1008, 564, ink, 43, grey);
        const labels = ["Quality", "Time", "Cost"];
        for (let i = 0; i < 3; i++) {
          const y = 315 + 148 * i;
          b += text(labels[i], 974, y + 22, 58);
          b += rail(1424, y, 520, [0.75, 0.56, 0.58][i] * e(0.34 + i * 0.31, 1.6 + i * 0.31));
          b += box(1470, y, 8, 83, white, 4);
        }
        b += pop(1.84, 1470, 713, text("Baseline", 0, 0, 45, grey));
      }
      break;
    }
    case "cyber-resilience-act": {
      if (!answer) {
        b +=
          at(633, 565, parcel, 1.58, -7) +
          at(984, 542, arrow) +
          at(
            1400,
            552,
            dot(0, 0, 224, "#354f98") +
              repeat(12, (i) => at(0, 0, dot(0, -169, 13, gold), 1, 30 * i)) +
              text("EU", 0, 41, 131),
          );
        b += pop(0.8, 1003, 539, box(0, 0, 58, 492, C.red, 17), 1, 7) + pop(1.47, 1014, 314, q(1.27));
        b += bird(582, 375, 2.84, 9 * Math.sin(9 * u), false);
      } else {
        b += text("Release evidence", 1288, 229, 70);
        for (let i = 0; i < 3; i++)
          b += pop(
            0.35 + i * 0.5,
            971 + 326 * i,
            492,
            page(["SBOM", "Issues", "Causes"][i], true),
            0.96,
            (i - 1) * 6,
          );
        b += pop(2, 1299, 698, card("CRA", 601, 120, blue, 71));
      }
      break;
    }
    case "agile-transformation": {
      if (!answer) {
        b += text("Sprint 42", 960, 211, 99);
        b += at(
          951,
          627,
          repeat(14, (i) => at(0, 0, path("M0 -278 V-327", grey, 17), 1, (i * 360) / 14)) +
            dot(0, 0, 304, blue) +
            dot(0, 0, 282, ink),
          1,
          u * 227,
        );
        b += bird(952, 842 - 120 * Math.abs(Math.sin(u * 10)), 4.36, 13 * Math.sin(u * 12));
        b += pop(1.26, 1458, 466, q(1.65));
      } else {
        for (let i = 0; i < 3; i++) {
          const x = 937 + 345 * i,
            y = 719 - i * 147;
          b += box(x, (y + 803) / 2, 328, 803 - y, blue, 14) + text(["Now", "Plan", "Goal"][i], x, y + 61, 53);
        }
        const run = k(0.3, 2.44),
          h = run * 2;
        b += bird(937 + 690 * run, 719 - 294 * run - 144 * Math.abs(Math.sin(h * Math.PI)), 2.32);
        b += pop(2.49, 1798, 311, badge(true, 0.83));
      }
      break;
    }
    case "release-validation-report": {
      if (!answer) {
        b += text("Release report?", 960, 168, 87);
        for (let i = 0; i < 7; i++) {
          const a = (i * 2 * Math.PI) / 7 + u * 0.88;
          b += at(
            960 + 630 * Math.cos(a),
            610 + 241 * Math.sin(a),
            page(["Epic", "CI", "PR", "#37", "#42", "Test", "Log"][i]),
            0.74,
            13 * Math.sin(a),
          );
        }
        b += bird(944, 711, 2.52, 14 * Math.sin(11 * u), false);
      } else {
        b += at(1494, 469, page("Release"), 1.64);
        for (let i = 0; i < 3; i++) {
          let y = 357 + i * 148;
          b += at(932, y, card(["Epic", "PR", "CI"][i], 234, 111, blue, 55));
          b += box(
            1055 + 108 * e(0.4 + i * 0.44, 1.14 + i * 0.44),
            y,
            216 * e(0.4 + i * 0.44, 1.14 + i * 0.44),
            10,
            grey,
            4,
          );
          b += pop(1.02 + i * 0.44, 1263, y, badge(true, 0.62));
        }
        b += pop(2.32, 1643, 639, badge(true, 1.22));
      }
      break;
    }
    case "expand-and-grow": {
      const team = (x, y) =>
        repeat(3, (i) => bird(x + (i - 1) * 171, y + bob * (i - 1), 1.97, Math.sin(5 * u + i) * 5));
      if (!answer) {
        b += text("Backlog", 963, 185, 101);
        b += team(959, 947);
        for (let i = 0; i < 6; i++)
          b += pop(
            0.03 + 0.31 * i,
            960 + 68 * Math.sin(4 * i),
            711 - i * 85,
            card("#" + (223 + i), 756, 89, i % 2 ? blue : "#606ba0", 53),
            1,
            4 * Math.cos(i),
          );
      } else {
        b += team(1102, 734);
        b += at(1496, 610, gears, 0.86, u * 79);
        b += at(1230, 318, card("Same team", 621, 155, blue, 71));
        for (let i = 0; i < 3; i++) {
          const v = e(0.33 + i * 0.58, 1.49 + i * 0.58);
          b +=
            at(1463 + 301 * v, 629 - i * 153 * v - 97 * Math.sin(v * Math.PI), parcel, 0.48, 360 * v, v) +
            pop(1.5 + i * 0.58, 1828, 672 - 153 * i, badge(true, 0.56));
        }
      }
      break;
    }
    default:
      throw Error(id);
  }
  return b;
}
