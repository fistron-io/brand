// The cut: each solution film retold from its problem, the hero's teaser and the role films.
// It draws nothing of the stories again: the problem and the answer of a film come from
// series.js and shorts.js as they are, and so does the ending, frame for frame the series'
// own ("Elevate engineering potential." to "Elevate your potential."); this file sets
// their order, their pace and their captions. A person watches these, not a machine: an
// answer plays slower than it was drawn and its punchline stays to be read. Loaded after
// film.js, shorts.js and series.js; its texts are in cuts.json.
(() => {
  const FPS = 30;
  // The series' ending starts at its frame 387 and lasts to its last, 629.
  const ENDING = { from: 387, frames: 243 };
  // A solution film, in frames: its title under the logo; the tired face, the problem with
  // its caption, the face in panic, the answer with its punchline and the relieved face,
  // each face as long as the series shows it; then the series' ending.
  const CUT = { title: 60, tired: 114, problem: 246, panic: 270, answer: 480, relief: 555, end: 555 + ENDING.frames };
  // how much slower than drawn an answer plays
  const SLOW = { film: 0.7, role: 0.5 };
  // when an answer's punchline appears, in the scene's own seconds
  const PUNCH = { film: 1.9, role: 2.05 };
  // the band that plays the films' music: one of the styles of cuts-sound.js
  const MUSIC = "drive";
  const TEASER = 705;
  const ROLE = { title: 75, monday: 195, answer: 435, end: 435 + ENDING.frames };

  const at = (x, y, b, s = 1, r = 0, a = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${a}">${b}</g>`;
  const box = (x, y, w, h, c, r = 26, stroke = "none", sw = 5) =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const line = (d, c, w = 13, fill = "none", extra = "") =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const label = (s, x, y, z, c = C.white, mono = false, anchor = "middle") =>
    txt(s, x, y, z, { anchor, w: mono ? 400 : 600, fill: c, mono, ls: mono ? 0 : -0.03 * z });
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const grey = "#bac7ea",
    blue = "#3e528b",
    rose = "#ff9396";
  const ground =
    box(960, 540, 1920, 1080, C.bg, 0) +
    dot(960, 558, 880, C.night) +
    dot(960, 558, 676, "#161f42") +
    dot(960, 558, 473, "#1e2b55");
  const badge = (ok, s = 1) =>
    at(
      0,
      0,
      dot(0, 0, 66, ok ? C.leaf : C.red) +
        line(ok ? "M-33 0 l23 24 44 -49" : "M-23 -23 L23 23 M23 -23 L-23 23", C.white, 15),
      s,
    );
  const pop = (t, when, x, y, b, s = 1, r = 0) => at(x, y, b, s * back(seg(t, when, when + 0.35)), r);
  const fit = (s, max, size, mono = false) => {
    measure.font = `${mono ? 400 : 600} ${size}px '${mono ? "IBM Plex Mono" : "IBM Plex Sans"}'`;
    const w = measure.measureText(s).width;
    return w > max ? (size * max) / w : size;
  };
  // What a frame of a story holds, without its svg element and its small logo.
  const inner = (svg) =>
    svg
      .replace(/^<svg[^>]*>/, "")
      .replace(/<\/svg>?\s*$/, "")
      .replace(BUG, "");
  // The caption across the bottom: one line, or the punchline with the solution's name under it.
  function bar(main, p, o = {}) {
    if (p <= 0) return "";
    const top = o.sub ? 868 : 896;
    const size = fit(main, 1720, o.sub ? 66 : 74, o.mono);
    return (
      `<g opacity="${eo(p)}" transform="translate(0 ${(1 - eo(p)) * 24})"><rect x="0" y="${top}" width="1920" height="${1080 - top}" fill="#070b1e" opacity="0.9"/>` +
      txt(main, 960, o.sub ? 962 : 1010, size, {
        w: o.mono ? 400 : 600,
        anchor: "middle",
        fill: o.fill || C.white,
        ls: o.mono ? 0 : -0.5,
        mono: o.mono,
      }) +
      (o.sub ? txt(o.sub, 960, 1034, 38, { w: 500, anchor: "middle", fill: C.leafL }) : "") +
      `</g>`
    );
  }
  const statusBadge = (status) =>
    `<rect x="1480" y="35" rx="35" width="398" height="78" fill="${C.yellow}"/>${txt(status, 1679, 89, 44, { anchor: "middle", fill: C.night, w: 600 })}`;
  // The title card, t in seconds: the logo and its line where the ending leaves them, and
  // under them what the film is about; kicker is a small line above it, status a chip under it.
  function titleCard(t, title, o = {}) {
    const p = eo(seg(t, 0, 0.35)),
      q = eo(seg(t, 0.2, 0.6));
    const size = fit(title, 1700, 104);
    return (
      `<rect width="1920" height="1080" fill="${C.night}"/>` +
      `<image href="${LOGO}" x="660" y="44" width="600" height="200" opacity="${p}" preserveAspectRatio="xMidYMid meet"/>` +
      txt("Assurance as a Platform (AaaP)", 960, 354, 53, { anchor: "middle", fill: C.ink, ls: -0.5, op: p }) +
      (o.kicker ? txt(o.kicker, 960, 520, 54, { anchor: "middle", fill: C.leafL, w: 600, op: q }) : "") +
      txt(title, 960, (o.kicker ? 640 : 612) + (1 - q) * 18, size, { w: 600, anchor: "middle", fill: C.white, ls: -0.02 * size, op: q }) +
      (o.status
        ? `<g opacity="${q}"><rect x="761" y="${o.kicker ? 712 : 690}" rx="35" width="398" height="78" fill="${C.yellow}"/>${txt(o.status, 960, (o.kicker ? 712 : 690) + 54, 44, { anchor: "middle", fill: C.night, w: 600 })}</g>`
        : "")
    );
  }

  // The teaser's last card, t in seconds from its start: the lockup, then "Assured" alone
  // for a while, then "not assumed." under it, and both stay.
  function assured(t) {
    const p = eo(seg(t, 0, 0.5)),
      first = eo(seg(t, 0.7, 1.1)),
      second = eo(seg(t, 2.4, 2.8));
    return (
      `<rect width="1920" height="1080" fill="${C.night}"/>` +
      `<image href="${LOGO}" x="660" y="${150 + (1 - p) * 30}" width="600" height="200" opacity="${p}" preserveAspectRatio="xMidYMid meet"/>` +
      txt("Assured", 960, 560 + (1 - first) * 18, 124, { w: 600, anchor: "middle", fill: C.leafL, ls: -2.5, op: first }) +
      txt("not assumed.", 960, 710 + (1 - second) * 18, 124, { w: 600, anchor: "middle", fill: C.white, ls: -2.5, op: second })
    );
  }

  // A solution film. row is its row of series.json, cut its entry of cuts.json.
  function cutFrame(f, row, cut) {
    const [id, title, pose, status, showStatus = true] = row;
    const old = legacy.includes(pose);
    const scene = (u, answer) => {
      fid = 0;
      return inner(old ? shortFrame((answer ? 5.8 : 1.8) + u) : wrapSVG(story(id, pose, answer ? 4 + u : u)));
    };
    // the ending is the series' own, frame for frame; so are the three faces
    if (f >= CUT.relief) return seriesFrame(ENDING.from + (f - CUT.relief), row);
    if (f >= CUT.answer) return pilotFrame(10.4 + (f - CUT.answer) / FPS);
    if (f >= CUT.problem && f < CUT.panic) return pilotFrame(5.0 + (f - CUT.problem) / FPS);
    if (f < CUT.title) return wrapSVG(titleCard(f / FPS, title, { status: showStatus ? status : "" }));
    if (f < CUT.tired) return pilotFrame((f - CUT.title) / FPS);
    let body, over;
    if (f < CUT.problem) {
      const s = (f - CUT.tired) / FPS;
      body = scene(Math.min(s, 3.19), false);
      over = BUG + bar(cut.cold, seg(s, 0.1, 0.35) * (1 - seg(s, 4.2, 4.4)), { mono: cut.mono });
    } else {
      const u = ((f - CUT.panic) / FPS) * SLOW.film;
      body = scene(Math.min(u, 3.66), true);
      over = BUG + bar(cut.punch, seg(u, PUNCH.film, PUNCH.film + 0.25), { sub: title });
    }
    if (status && showStatus) over += statusBadge(status);
    return wrapSVG(
      `<rect width="1920" height="1080" fill="${C.bg}"/><g transform="translate(0 -44)">${body}</g>${over}`,
    );
  }

  // The teaser of the homepage's hero, a loop: failed, re-run, failed, re-run, passed; Flaky
  // behind the checkbox; Fištrónek finds out why and the card says it; "Assured", "not assumed."
  function retryFrame(f) {
    const t = (f % TEASER) / FPS;
    fid = 0;
    const builds = ["#4812", "#4813", "#4814"];
    // the runs: [when the result shows, passed]
    const run = t < 2.45 ? 0 : t < 3.85 ? 1 : 2;
    const running = (t >= 2.0 && t < 2.45) || (t >= 3.35 && t < 3.85);
    const passed = run === 2 && !running;
    const shown = [0, 2.45, 3.85][run];
    const shake = running ? 0 : Math.sin((t - shown) * 60) * 10 * (1 - seg(t, shown, shown + 0.3)) * (passed ? 0 : 1);
    const cx = 760,
      cy = 450;
    const mark = running
      ? box(0, 0, 460, 460, blue, 102) +
        at(0, 0, line("M0 -132 A132 132 0 1 1 -132 0", C.white, 30), 1, t * 720)
      : passed
        ? box(0, 0, 460, 460, C.leaf, 102) + line("M-112 8 L-36 92 L118 -84", C.white, 54)
        : box(0, 0, 460, 460, C.red, 102) + line("M-94 -94 L94 94 M94 -94 L-94 94", C.white, 54);
    const word = running ? "running" : passed ? "PASSED" : "FAILED";
    // the button and the pointer that presses it twice
    const press = (when) => seg(t, when - 0.05, when) * (1 - seg(t, when + 0.1, when + 0.25));
    const pressed = Math.max(press(2.0), press(3.35));
    const bx = 1370,
      by = 450;
    const button = at(
      bx,
      by,
      box(0, 0, 360, 128, pressed > 0.3 ? "#2b3a6e" : C.panel, 28, grey, 6) +
        at(-112, 0, line("M34 -8 A36 36 0 1 0 36 12 M36 -34 V-6 H8", grey, 10), 0.8) +
        label("Re-run", 40, 20, 58),
      1 - 0.06 * pressed,
    );
    const go = (a, b) => eo(seg(t, a, b));
    const px = 1760 - 320 * go(1.5, 1.95),
      py = 930 - 420 * go(1.5, 1.95);
    const away = eo(seg(t, 4.3, 4.8));
    const pointer = at(
      px + 300 * away,
      py + 260 * away,
      `<path d="M0 0 L0 74 L20 56 L34 88 L48 82 L34 50 L60 50 Z" fill="${C.white}" stroke="${C.night}" stroke-width="5" stroke-linejoin="round"/>`,
      1.5 - 0.2 * pressed,
    );
    let b = ground;
    // Fištrónek lifts the checkbox and Flaky ends behind the tape
    const lift = eo(seg(t, 9.7, 10.6));
    const swap = seg(t, 10.7, 11.1);
    const peek = eo(seg(t, 4.5, 5.1)) * (1 - seg(t, 10.4, 10.7));
    const giggle = Math.sin(t * 34) * 5 * peek;
    if (t >= 4.4 && swap < 1)
      b += flaky(cx + 196 + 36 * peek, cy - 170 - 104 * peek + giggle, 3.6, 14 + giggle);
    const scene = 1 - swap;
    if (scene > 0) {
      b += at(
        0,
        0,
        at(0, 0, label("build " + builds[run], cx, 160, 46, grey, true), 1, 0, 1 - seg(t, 4.3, 4.5)) +
          at(cx + shake, cy - 250 * lift, mark, 1, -24 * lift) +
          label(word, cx, 836, 118, running ? grey : passed ? C.leafL : rose) +
          (t < 4.6 ? button : at(bx, by, "", 1)),
        1,
        0,
        scene,
      );
      if (t >= 8.5)
        b += at(-420 + 640 * eo(seg(t, 8.5, 9.6)), 520 + Math.sin(t * 5) * 8, crow("investigating", -330, -305, 660), 1, 0, scene);
    }
    if (swap > 0) {
      b += at(560, 480 + 30 * (1 - eo(swap)), crow("quarantine", -440, -407, 880), 1, 0, eo(swap));
      // why it failed: the same commit ran three times, and the test is the reason
      const card = eo(seg(t, 12.0, 12.4)),
        name = eo(seg(t, 12.9, 13.3)),
        reason = eo(seg(t, 13.9, 14.3));
      b += at(
        1400,
        430 + 24 * (1 - card),
        box(0, 0, 820, 520, C.white, 30) +
          label("same commit · 3 runs", -350, -180, 42, "#5c6890", true, "start") +
          repeat(3, (i) => at(-250 + 200 * i, -78, badge(i === 2, 0.66)) + label(builds[i], -250 + 200 * i, 14, 36, C.night, true)) +
          at(0, 0, label("test_checkout", -350, 122, 60, C.night, true, "start") + at(238, 104, box(0, 0, 200, 76, C.yellow, 38) + label("flaky", 0, 16, 46, C.night)), 1, 0, name) +
          at(0, 0, label("waits 2 s · the page needs 3 s", -350, 208, 38, "#b3261e", true, "start"), 1, 0, reason),
        1,
        0,
        card,
      );
    }
    if (t < 4.8) b += pointer;
    const say = (s, a, z) => bar(s, seg(t, a, a + 0.25) * (1 - seg(t, z - 0.25, z)));
    b +=
      say("Re-run.", 1.6, 3.0) +
      say("Fixed?", 3.9, 4.6) +
      say("Passed on retry is not a fix.", 4.9, 8.6) +
      say("Fistron finds out why.", 9.3, 13.7) +
      say("The test waits 2 s. The page needs 3.", 14.0, 17.9);
    if (t >= 18.0) {
      // the lockup and the line in two steps, then the first frame again so the loop has no seam
      const back0 = seg(t, 23.0, 23.47);
      b = at(0, 0, assured(t - 18.0), 1, 0, 1);
      if (back0 > 0) b += at(0, 0, inner(retryFrame(0)), 1, 0, eo(back0));
    }
    return wrapSVG(b);
  }

  // The role films: the role's question, its Monday, Fištrónek's answer, the end card.
  const duckAt = (x, y, s = 2.2, r = 0, happy = false, flip = false) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip ? -1 : 1} 1)">${duck(0, 0, s, happy)}</g>`;
  const chip = (s, w, c = C.panel, stroke = blue, fill = C.white, z = 50) =>
    box(0, 0, w, 104, c, 22, stroke, 5) + label(s, 0, z * 0.34, z, fill, true);
  const MONDAY = {
    // five ducks, each pointing at the next one
    developer(u) {
      let b = at(960, 190, box(0, 0, 760, 104, C.red, 22) + label("BUILD FAILED  #4812", 0, 19, 54, C.white, true));
      b += repeat(5, (i) => {
        const x = 330 + 315 * i,
          turn = Math.floor(u * 2.2 + i) % 2 === 0;
        const say = seg(u, 0.5 + i * 0.45, 0.7 + i * 0.45);
        return (
          duckAt(x, 690 - 26 * Math.abs(Math.sin(u * 6 + i)), 2.5, 0, false, !turn) +
          at(x + (turn ? 70 : -70), 470, line("M-52 0 H52 l-28 -28 M52 0 l-28 28", C.yellow, 14), 1, turn ? 0 : 180) +
          at(x, 372, box(0, 0, 236, 84, C.white, 20) + label("Not me.", 0, 16, 46, C.night), back(say) * (say > 0 ? 1 : 0), i % 2 ? 4 : -4)
        );
      });
      return b;
    },
    // a duck on a retry button that wears out
    "quality-engineer"(u) {
      const hits = Math.floor(u * 4.5);
      const down = Math.abs(Math.sin(u * 4.5 * Math.PI));
      const worn = ["RETRY", "RETRY", "RETR", "RETR", "RET", "RE", "RE", "R"][Math.min(7, Math.floor(u * 2))];
      const count = [3, 7, 12, 19, 27, 38, 51, 64][Math.min(7, Math.floor(u * 2))];
      const ok = hits % 3 === 2;
      let b = at(1420, 300, badge(ok, 1.5)) + label(ok ? "passed" : "failed", 1420, 470, 56, ok ? C.leafL : rose, true);
      b += label("retry ×" + count, 1420, 600, 64, grey, true);
      b += at(760, 720 + 14 * (1 - down), box(0, 0, 720, 150, "#8f2f33", 46) + box(0, -26, 720, 150, C.red, 46) + label(worn, 0, 6, 104));
      b += duckAt(760, 640 - 190 * down, 3.1, 8 * Math.sin(u * 9));
      return b;
    },
    // the diff is green, the door still says 403
    "platform-engineer"(u) {
      const bump = Math.abs(Math.sin(u * 4.2));
      let b = at(
        560,
        470,
        box(0, 0, 640, 440, C.white, 26) +
          label("policy.yaml", -290, -150, 44, C.night, true, "start") +
          box(0, -40, 580, 70, "#d9f2e2", 10) +
          label("+ allow: upload", -270, -22, 46, "#1f6b43", true, "start") +
          repeat(2, (i) => box(-60 + 30 * i, 50 + 56 * i, 420 - 60 * i, 16, "#95a4c7", 7)) +
          at(170, 150, box(0, 0, 250, 88, C.leaf, 20) + label("Merged", 0, 18, 50), back(seg(u, 0.3, 0.65)), -6),
      );
      b += at(
        1420,
        500,
        box(0, 0, 330, 560, "#2a3769", 22, grey, 8) +
          dot(110, 30, 20, grey) +
          at(0, -150, box(0, 0, 230, 120, C.red, 20) + label("403", 0, 34, 92, C.white, true), 1 + 0.08 * Math.sin(u * 12)),
      );
      b += duckAt(1130 + 70 * bump, 760, 2.6, -10 * (1 - bump));
      return b;
    },
    // every dashboard is green and the team waits
    manager(u) {
      let b = repeat(8, (i) => {
        const x = 420 + 360 * (i % 4),
          y = 250 + 230 * Math.floor(i / 4);
        return at(
          x,
          y,
          box(0, 0, 310, 190, "#194837", 22, C.leafL, 5) +
            at(-92, -30, badge(true, 0.5)) +
            repeat(4, (j) => box(-34 + 46 * j, 50 - 14 * ((i + j) % 3), 30, 44 + 28 * ((i + j) % 3), C.leafL, 8)),
          back(seg(u, 0.08 * i, 0.08 * i + 0.3)),
        );
      });
      b += repeat(3, (i) => duckAt(700 + 250 * i, 800, 2.3, 4 * Math.sin(u * 2 + i)));
      b += repeat(3, (i) => label("z", 760 + 250 * i + 20 * ((u * 1.4 + i * 0.3) % 1), 690 - 60 * ((u * 1.4 + i * 0.3) % 1), 54, grey, true));
      return b;
    },
  };
  const ANSWER = {
    developer(u) {
      const hashes = ["a81f2c0", "3f9c2a1", "c07d9e4", "9b12f77"];
      const found = seg(u, 1.5, 1.8);
      const scan = eo(seg(u, 0.5, 1.5));
      let b = at(-430 + 829 * eo(seg(u, 0, 0.52)), 500 + Math.sin(5 * u) * 8, crow("investigating", -350, -324, 700));
      b += repeat(4, (i) => {
        const y = 220 + 132 * i,
          hit = i === 1;
        return at(
          1300,
          y,
          chip(hashes[i], 520, hit && found ? "#3a3410" : C.panel, hit && found ? C.yellow : blue, hit || !found ? C.white : "#6d7aa6", 54),
          hit ? 1 + 0.08 * back(found) * (found > 0 ? 1 : 0) : 1,
        );
      });
      b += at(940, 220 + 396 * (scan < 0.5 ? scan * 2 : 1 - (scan - 0.5) * 1.34), dot(0, 0, 44, "none") + `<circle r="44" fill="none" stroke="${C.white}" stroke-width="12"/>` + line("M30 30 L62 62", C.white, 14), 1, 0, 1 - found);
      b += pop(u, 1.85, 1300, 770, label("3f9c2a1 · login redirect", 0, 0, 50, C.yellow, true));
      b += pop(u, 2.0, 1640, 352, badge(true, 1.05));
      return b;
    },
    "quality-engineer"(u) {
      let b = at(-520 + 1010 * eo(seg(u, 0, 0.55)), 480 + Math.sin(5 * u) * 6, crow("quarantine", -430, -398, 860));
      b += pop(u, 0.9, 1380, 330, chip("test_checkout", 600, C.panel, blue, C.white, 54));
      b += pop(u, 1.3, 1380, 470, box(0, 0, 600, 96, C.yellow, 22) + label("flaky · quarantined", 0, 17, 48, C.night));
      b += pop(u, 1.8, 1250, 640, badge(true, 1.1)) + pop(u, 1.8, 1470, 660, label("build", 0, 0, 60, C.leafL, true));
      return b;
    },
    "platform-engineer"(u) {
      let b = at(-430 + 800 * eo(seg(u, 0, 0.52)), 500 + Math.sin(5 * u) * 8, crow("telescope", -350, -324, 700));
      const jobs = [
        ["build", true],
        ["test", true],
        ["deploy", false],
      ];
      b += label("3f9c2a1", 1300, 250, 50, grey, true);
      b += repeat(3, (i) => {
        const [name, ran] = jobs[i];
        const x = 1010 + 290 * i;
        return (
          pop(
            u,
            0.6 + 0.3 * i,
            x,
            400,
            ran
              ? box(0, 0, 250, 130, "#194837", 24, C.leafL, 6) + label(name, 0, 18, 54, C.white, true)
              : `<rect x="-125" y="-65" width="250" height="130" rx="24" fill="${C.panel}" stroke="${C.yellow}" stroke-width="7" stroke-dasharray="18 14"/>` + label(name, 0, 18, 54, C.yellow, true),
          ) + (i < 2 ? at(x + 145, 400, line("M-18 0 H18", grey, 10), 1, 0, seg(u, 0.9 + 0.3 * i, 1.1 + 0.3 * i)) : "")
        );
      });
      b += pop(u, 1.75, 1300, 580, box(0, 0, 760, 100, C.yellow, 22) + label("deploy job did not run", 0, 18, 50, C.night));
      return b;
    },
    manager(u) {
      let b = at(-430 + 780 * eo(seg(u, 0, 0.52)), 500 + Math.sin(5 * u) * 8, crow("newspaper", -350, -324, 700));
      const parts = [
        ["code", 150, blue],
        ["review wait", 520, C.yellow],
        ["CI", 170, blue],
        ["deploy", 110, blue],
      ];
      let x = 830;
      b += label("one change, start to production", 1330, 300, 44, grey, true);
      parts.forEach(([name, w, c], i) => {
        const p = eo(seg(u, 0.5 + 0.2 * i, 0.9 + 0.2 * i));
        b += `<rect x="${x}" y="370" width="${(w - 12) * p}" height="110" rx="20" fill="${c}"/>`;
        b += at(x + w / 2, i === 1 ? 560 : 548, label(name, 0, 0, i === 1 ? 50 : 38, c === C.yellow ? C.yellow : grey, true), 1, 0, p);
        x += w;
      });
      const draw = seg(u, 1.6, 2.2);
      b += `<ellipse cx="1240" cy="425" rx="300" ry="104" fill="none" stroke="${rose}" stroke-width="12" pathLength="1" stroke-dasharray="${draw} 1" transform="rotate(-3 1240 425)"/>`;
      return b;
    },
  };
  // endRow is a row of series.json whose ending the film takes: an available solution's,
  // or for a role that is not available yet one with that status.
  function roleFrame(f, role, endRow) {
    fid = 0;
    const preview = role.status;
    if (f >= ROLE.answer) return seriesFrame(ENDING.from + (f - ROLE.answer), endRow);
    let b = ground;
    if (f < ROLE.title) return wrapSVG(titleCard(f / FPS, role.question, { kicker: role.kicker, status: preview }));
    if (f < ROLE.monday) {
      const u = (f - ROLE.title) / FPS;
      b += MONDAY[role.id](u) + BUG + bar(role.monday, seg(u, 0.15, 0.4) * (1 - seg(u, 3.75, 4)));
    } else {
      const u = ((f - ROLE.monday) / FPS) * SLOW.role;
      b += ANSWER[role.id](u) + BUG + bar(role.punch, seg(u, PUNCH.role, PUNCH.role + 0.2), { sub: role.question });
    }
    if (preview) b += statusBadge(preview);
    return wrapSVG(b);
  }

  // What is heard and when: [sound, seconds, ...its arguments]; cuts-sound.js makes the
  // sounds. A cue's time is its scene's time: move a scene and its cue moves here.
  // kind is "film", "retry" or "role"; a role film also gives its role's id. style is the
  // music's band, the series' own unless another is asked for.
  //
  // The music is 120 beats a minute, so a bar is two seconds, and its bars are placed so
  // that the full band comes in with Fištrónek's answer and the last chord falls before
  // the film ends. The teaser's twelve bars fill its loop exactly.
  function cues(kind, id, style = MUSIC) {
    const s = (f) => f / FPS,
      bar = 2,
      // the nearest sixteenth of the music, so that a pitched effect falls in with it
      near = (t) => Math.round(t * 8) / 8;
    const band = ["drop:C", "drop:G", "drop:Am", "drop:F"];
    if (kind === "film") {
      const answer = s(CUT.panic);
      return [
        ["music", 0, 120, answer - 4 * bar, ["verse:Am", "verse:F", "verse:Am", "build:G", ...band, ...band, "end:C"], style],
        ["note", 0.25],
        ["sigh", s(CUT.title)],
        ["buzz", near(s(CUT.tired) + 0.12)],
        ["panic", near(s(CUT.problem) + 0.05)],
        ["whoosh", answer],
        ["chime", near(answer + PUNCH.film / SLOW.film)],
        ["relief", s(CUT.answer)],
        ["ending", s(CUT.relief)],
      ];
    }
    if (kind === "retry")
      return [
        ["music", 0, (12 * 4 * 60 * FPS) / TEASER, 0, ["verse:Am", "verse:F", "verse:Am", "verse:F", "verse:Am", "build:G", ...band, "end:C", "hold"], style],
        // failed, re-run, failed, re-run, passed
        ["buzz", 0.05],
        ["click", 2.0],
        ["buzz", 2.47],
        ["click", 3.35],
        ["ding", 3.87],
        // Flaky peeks out; Fištrónek flies in, lifts the checkbox, and the tape is up
        ["giggle", 4.7],
        ["whoosh", 8.5],
        ["rise", 9.7],
        ["thud", 10.75],
        // the card: the runs, the test, the reason
        ["tick", 12.05],
        ["tick", 12.95],
        ["chime", 13.95],
        ["assured", 18.0],
      ];
    const m = s(ROLE.title),
      a = s(ROLE.monday),
      slow = (u) => a + u / SLOW.role;
    const scale = [783.99, 698.46, 659.25, 587.33, 523.25];
    const monday = {
      // each duck says "Not me.", a note lower than the one before
      developer: [["buzz", m + 0.1], ...scale.map((f, i) => ["tick", m + 0.5 + 0.45 * i, f, 0.16])],
      // the duck lands on the button
      "quality-engineer": Array.from({ length: 17 }, (_, k) => ["click", m + (k + 1) / 4.5, 0.1]),
      // the stamp, then the duck against the door
      "platform-engineer": [["thud", m + 0.4], ["buzz", m + 1.12], ...[1.87, 2.62, 3.37].map((u) => ["thud", m + u, 0.14])],
      // eight dashboards turn green, and everyone waits
      manager: [...Array.from({ length: 8 }, (_, i) => ["tick", m + 0.1 + 0.08 * i, 1046.5, 0.08]), ["sigh", m + 1.7]],
    };
    const lines = {
      developer: [1.5, 1.85],
      "quality-engineer": [0.9, 1.3, 1.8],
      "platform-engineer": [0.6, 0.9, 1.2, 1.75],
      manager: [0.5, 0.7, 0.9, 1.1],
    };
    return [
      ["music", 0, 120, a - 3 * bar, ["verse:Am", "verse:F", "build:G", ...band, "drop:C", "drop:G", "drop:F", "end:C"], style],
      ["note", 0.25],
      ...monday[id],
      ["whoosh", a],
      ...lines[id].map((u) => ["tick", slow(u)]),
      ["chime", near(slow(PUNCH.role))],
      ["ending", s(ROLE.answer)],
    ];
  }

  Object.assign(window, { cutFrame, retryFrame, roleFrame, cues, CUT, TEASER, ROLE, ENDING });
})();
