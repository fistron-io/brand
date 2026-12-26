// Renders the cut (cuts.js): the solution films, the teaser and the role films.
//
//   node ads/cuts-render.js ads/out/cuts                 every film, 1280x720 with its still
//   ONLY=flaky,retry,role-manager node ads/cuts-render.js ads/out/cuts
//   node ads/cuts-render.js ads/out/cuts --proof         stills of each scene instead of the films
//   SIZE=1920 node ads/cuts-render.js ads/out/masters    Full HD
//   node ads/cuts-render.js ads/out/cuts --silent        without the sound track
//   MUSIC=cartoon node ads/cuts-render.js ads/out/try    the music in another style
//
// Needs what the series needs: npm install, a Chromium (CHROMIUM or Playwright's), the system's
// Noto Color Emoji and ffmpeg with libx264.
const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright"),
  { spawn } = require("child_process"),
  { once } = require("events"),
  { wav } = require("./cuts-sound");
const root = path.resolve(__dirname, "..");
const rows = require("./series.json"),
  cuts = require("./cuts.json");
const out = path.resolve(process.argv[2] || "ads/out/cuts"),
  proof = process.argv.includes("--proof"),
  silent = process.argv.includes("--silent"),
  only = (process.env.ONLY || "").split(",").filter(Boolean),
  width = Number(process.env.SIZE || 1280),
  scale = width / 1920;
fs.mkdirSync(out, { recursive: true });

// What to film: its file, the stage's variant, the frame function and its argument, its
// length in frames, the frame of its still, the frames to check and whose sound it has.
// a role film ends as the series does: on an available solution's ending, or, for a role
// that is not available yet, on the ending of a solution with that status
const endRow = (role) => rows.find((r) => (role.status ? r[3] === role.status && r[4] !== false : !r[3]));
const jobs = [
  ...cuts.films.map((cut) => {
    const row = rows.find((r) => r[0] === cut.row);
    if (!row) throw new Error(`cuts.json: no row ${cut.row} in series.json`);
    return { file: cut.id, variant: row[2], fn: "cutFrame", args: [row, cut], sound: ["film"], frames: 798, still: 214, check: [30, 80, 130, 214, 250, 300, 380, 470, 500, 540, 640, 790] };
  }),
  { file: "retry", variant: "flaky", fn: "retryFrame", args: [], sound: ["retry"], frames: 705, still: 180, check: [0, 66, 125, 180, 270, 310, 345, 375, 400, 430, 520, 570, 640, 700] },
  ...cuts.roles.map((role) => ({ file: role.file, variant: "flaky", fn: "roleFrame", args: [role, endRow(role)], sound: ["role", role.id], frames: 678, still: 160, check: [40, 130, 190, 260, 330, 420, 450, 540, 670] })),
].filter((job) => !only.length || only.includes(job.file));

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  const info = {};
  for (const job of jobs) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on("pageerror", (e) => console.error(`${job.file}: ${e.message}`));
    await page.route("http://brand.local/**", (route) => {
      const src = path.resolve(root, "." + new URL(route.request().url()).pathname);
      if (!src.startsWith(root + "/") || !fs.existsSync(src)) return route.abort();
      return route.fulfill({ path: src });
    });
    await page.goto("http://brand.local/ads/stage.html#" + job.variant);
    for (const s of ["shorts", "series", "cuts"]) await page.addScriptTag({ url: `http://brand.local/ads/${s}.js` });
    await page.evaluate(async (pose) => {
      await window.ready;
      const loads = ["../logo/fistron-mark.svg", ...["broom", "stamp", "telescope", "newspaper", "quarantine", "investigating"].map(POSE)];
      if (!legacy.includes(pose)) loads.push(POSE(pose));
      await Promise.all(
        loads.map((src) => {
          const img = new Image();
          img.src = src;
          pre.append(img);
          return img.decode();
        }),
      );
    }, job.variant);
    const session = await page.context().newCDPSession(page);
    const shot = async (f, quality = 92, k = scale) => {
      // a frame is filmed once its pictures are decoded and painted: a pose that is still
      // being decoded would be missing from that frame
      await page.evaluate(async ([fn, f, args]) => {
        s.innerHTML = window[fn](f, ...args);
        await Promise.all([...s.querySelectorAll("image")].map((image) => image.decode().catch(() => {})));
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, [job.fn, f, job.args]);
      const { data } = await session.send("Page.captureScreenshot", {
        format: "jpeg", quality, optimizeForSpeed: true, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: k },
      });
      return Buffer.from(data, "base64");
    };
    await shot(0);
    await page.waitForTimeout(200); // the first frame's images decoded
    if (proof) {
      for (const f of job.check) fs.writeFileSync(path.join(out, `${job.file}-${String(f).padStart(3, "0")}.jpg`), await shot(f, 80, 0.25));
    } else {
      const video = path.join(out, job.file + ".mp4"),
        track = path.join(out, job.file + ".wav");
      // the sound is as long as the picture, so the two end together
      const sound = [job.sound[0], job.sound[1], process.env.MUSIC];
      if (!silent) fs.writeFileSync(track, wav(await page.evaluate(([kind, id, style]) => cues(kind, id, style || undefined), sound), job.frames / 30));
      const audio = silent ? ["-an"] : ["-i", track, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "128k"];
      const encode = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-",
        ...audio, "-c:v", "libx264", "-preset", "medium", "-crf", width > 1280 ? "18" : "23", "-pix_fmt", "yuv420p", "-profile:v", "high",
        "-r", "30", "-movflags", "+faststart", video], { stdio: ["pipe", "inherit", "inherit"] });
      for (let f = 0; f < job.frames; f++) {
        const jpeg = await shot(f);
        if (f === job.still) fs.writeFileSync(path.join(out, job.file + ".jpg"), await shot(f, 88));
        if (!encode.stdin.write(jpeg)) await once(encode.stdin, "drain");
      }
      encode.stdin.end();
      const [code] = await once(encode, "close");
      if (!silent) fs.rmSync(track);
      if (code) throw new Error(`${job.file}: ffmpeg exited ${code}`);
      info[job.file] = { seconds: job.frames / 30 };
    }
    await page.close();
    console.log(job.file);
  }
  await browser.close();
})();
