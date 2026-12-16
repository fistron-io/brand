const { chromium } = require("playwright");
const fs = require("fs"),
  path = require("path"),
  { spawn } = require("child_process"),
  { once } = require("events");
const pilot = process.argv.includes("--pilot");
const root = path.resolve(__dirname, ".."),
  out = path.resolve(process.argv[2] || "ads/out");
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  try {
    for (const name of ["flaky", "cause", "aicode", "slowci", "tokens", "audit", "migration"]) {
      if (pilot && name !== "slowci") continue;
      if (process.env.ONLY && !process.env.ONLY.split(",").includes(name)) continue;
      const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
      await p.route("http://brand.local/**", (route) => {
        const file = path.resolve(root, "." + new URL(route.request().url()).pathname);
        if (!file.startsWith(root + "/") || !fs.existsSync(file)) return route.abort();
        return route.fulfill({ path: file });
      });
      await p.goto("http://brand.local/ads/stage.html#" + name);
      await p.addScriptTag({ url: "http://brand.local/ads/shorts.js" });
      await p.evaluate(async (withMark) => {
        await window.ready;
        if (withMark) {
          const mark = new Image();
          mark.src = "../logo/fistron-mark.svg";
          pre.appendChild(mark);
          await mark.decode();
        }
        await Promise.all(
          ["investigating", "redpen", "conductor", "lightbulb", "broom", "stamp"].map((n) => {
            const img = new Image();
            img.src = POSE(n);
            pre.appendChild(img);
            return img.decode();
          }),
        );
      }, pilot);
      const test = process.argv.includes("--proof");
      const ff = test
        ? null
        : spawn(
            "ffmpeg",
            [
              "-loglevel",
              "error",
              "-y",
              "-f",
              "image2pipe",
              "-framerate",
              "30",
              "-i",
              "-",
              "-c:v",
              "libx264",
              "-preset",
              "veryfast",
              "-crf",
              "16",
              "-pix_fmt",
              "yuv420p",
              "-movflags",
              "+faststart",
              path.join(out, pilot ? "Fast-Feedback-Loop.mp4" : "Fistron-" + name + ".mp4"),
            ],
            { stdio: ["pipe", "inherit", "inherit"] },
          );
      const samples = pilot ? [0.6,3,4.6,5.4,6.6,7.44,8.35,10,11.8,13.8,16.3,20.5] :
        [0.9, 3.1, 4.4, 5.4, 8.5, 11, 13.8, 17.5];
      let shot;
      for (let i = 0; i < (test ? samples.length : pilot ? 630 : 540); i++) {
        const time = test ? samples[i] : i / 30;
        await p.evaluate(([t, pilot]) => { if (pilot) s.innerHTML = pilotFrame(t); else show(t); }, [time, pilot]);
        shot = await p.screenshot({ type: "jpeg", quality: 96 });
        if (test) fs.writeFileSync(path.join(out, name + String(i).padStart(2,"0") + ".jpg"), shot);
        else if (!ff.stdin.write(shot)) await once(ff.stdin, "drain");
      }
      if (ff) {
        ff.stdin.end();
        if ((await once(ff, "close"))[0]) throw Error(name);
      }
      await p.close();
      console.log(name);
    }
  } finally {
    await b.close();
  }
})();
