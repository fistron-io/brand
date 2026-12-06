// Renders the Fistron ad: every scene of a variant filmed frame by frame in Chromium
// (Playwright) and piped to ffmpeg, one file a scene, then the scenes joined into one video.
//
//   npm run ad -- cause            one variant: ads/out/fistron-ad-B2-cause-16x9.mp4
//   npm run ad -- all              every variant (flaky, cause, aicode, slowci)
//   npm run ad:storyboard -- flaky the storyboard's stills as ads/storyboard.png
//
// Needs `npm install` (IBM Plex, Playwright) with Playwright's Chromium, the system's Noto Color
// Emoji and ffmpeg with libx264 on the PATH. --out <dir> writes elsewhere than ads/out.
const { chromium } = require("playwright");
const { spawn, spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const FPS = 30;
const HERE = __dirname;
const NAMES = ["flaky", "cause", "aicode", "slowci"];

function args(argv) {
  const at = argv.indexOf("--out");
  const out = at >= 0 ? path.resolve(argv[at + 1]) : path.join(HERE, "out");
  const rest = at >= 0 ? argv.filter((a, i) => i !== at && i !== at + 1) : argv;
  const storyboard = rest.includes("--storyboard");
  const asked = rest.filter((a) => !a.startsWith("--"));
  const names = asked.length === 0 || asked.includes("all") ? NAMES : asked;
  const unknown = names.filter((n) => !NAMES.includes(n));
  if (unknown.length) throw new Error(`no such variant: ${unknown.join(", ")} (one of ${NAMES.join(", ")}, or all)`);
  return { out, names: storyboard && asked.length === 0 ? ["flaky"] : names, storyboard };
}

function ffmpeg(argv) {
  const run = spawn("ffmpeg", argv, { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((resolve, reject) =>
    run.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))),
  );
  return { stdin: run.stdin, done };
}

async function open(browser, page, variant) {
  const url = `file://${path.join(HERE, page)}#${variant}`;
  const tab = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  tab.on("pageerror", (e) => console.error(`${variant}: ${e.message}`));
  await tab.goto(url);
  await tab.evaluate(() => Promise.all([document.fonts.ready, window.ready || Promise.resolve()]));
  return tab;
}

async function film(browser, variant, out) {
  const tab = await open(browser, "stage.html", variant);
  const { scenes, file } = await tab.evaluate(() => ({
    scenes: SCENES.map(([a, b]) => [a, b]),
    file: VARIANTS[VARIANT].file,
  }));
  const dir = path.join(out, variant);
  fs.mkdirSync(dir, { recursive: true });
  const list = [];
  for (const [i, [a, b]] of scenes.entries()) {
    const frames = Math.round((b - a) * FPS);
    const scene = path.join(dir, `scene${i}.mp4`);
    const encode = ffmpeg(["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg",
      "-i", "-", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", String(FPS), scene]);
    for (let f = 0; f < frames; f++) {
      await tab.evaluate((t) => window.show(t), a + (f + 0.5) / FPS);
      if (f === 0) await tab.waitForTimeout(150); // the scene's images decoded
      const shot = await tab.screenshot({ type: "jpeg", quality: 92 });
      if (!encode.stdin.write(shot)) await new Promise((r) => encode.stdin.once("drain", r));
    }
    encode.stdin.end();
    await encode.done;
    list.push(`file '${scene.replace(/'/g, "'\\''")}'`);
    console.log(`${variant}: scene ${i + 1} of ${scenes.length}, ${frames} frames`);
  }
  await tab.close();
  const listed = path.join(dir, "scenes.txt");
  fs.writeFileSync(listed, list.join("\n") + "\n");
  const video = path.join(out, `fistron-ad-${file}-16x9.mp4`);
  await ffmpeg(["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listed, "-c", "copy",
    "-movflags", "+faststart", video]).done;
  console.log(`${variant}: ${video}`);
}

async function storyboard(browser, variant) {
  const tab = await open(browser, "storyboard.html", variant);
  await tab.setViewportSize({ width: 1920, height: 1080 });
  const png = path.join(HERE, "storyboard.png");
  await tab.screenshot({ path: png, fullPage: true });
  await tab.close();
  console.log(`storyboard: ${png}`);
}

(async () => {
  const { out, names, storyboard: still } = args(process.argv.slice(2));
  // the end card's 🫵 is the system's Noto Color Emoji (fonts-noto-color-emoji): said when missing
  const emoji = spawnSync("fc-list", ["Noto Color Emoji"], { encoding: "utf8" });
  if (emoji.status === 0 && !emoji.stdout.trim()) console.error("Noto Color Emoji is not installed: the end card's 🫵 would be missing");
  const browser = await chromium.launch();
  try {
    if (still) await storyboard(browser, names[0]);
    else for (const name of names) await film(browser, name, out);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
