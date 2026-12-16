const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright"),
  { spawn, execFileSync } = require("child_process"),
  { once } = require("events");
const shiftLeft = require("./shift-left.json");
const list = require("./series.json"),
  root = path.resolve(__dirname, ".."),
  out = path.resolve(process.argv[2] || "ads/out/series"),
  proof = process.argv.includes("--proof");
const temp = path.resolve(process.env.PARTS || path.join(out, ".parts"));
for (const d of [out, temp]) fs.mkdirSync(d, { recursive: true });
const file = (i) => String(i + 1).padStart(2, "0") + "-" + list[i][0];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  async function render(i, shared = false) {
    const row = list[i],
      name = file(i),
      p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    await p.route("http://brand.local/**", (route) => {
      const src = path.resolve(root, "." + new URL(route.request().url()).pathname);
      if (!src.startsWith(root + "/") || !fs.existsSync(src)) return route.abort();
      return route.fulfill({ path: src });
    });
    await p.goto("http://brand.local/ads/stage.html#" + row[2]);
    for (const s of ["shorts", "series"]) await p.addScriptTag({ url: "http://brand.local/ads/" + s + ".js" });
    await p.evaluate((data) => {
      window.shiftLeft = data;
    }, shiftLeft);
    await p.evaluate(async (row) => {
      await window.ready;
      const loads = ["../logo/fistron-mark.svg", POSE("broom"), POSE("stamp")];
      if (row[0] === "shift-left") loads.push(POSE("working"), POSE("chef"), POSE("teacher"));
      if (!legacy.includes(row[2])) loads.push(POSE(row[2]));
      await Promise.all(
        loads.map((src) => {
          let img = new Image();
          img.src = src;
          pre.append(img);
          return img.decode();
        }),
      );
    }, row);
    const session = await p.context().newCDPSession(p);
    async function shot(f) {
      await p.evaluate(
        ([f, row]) => {
          s.innerHTML = seriesFrame(f, row);
        },
        [f, row],
      );
      return Buffer.from(
        (await session.send("Page.captureScreenshot", { format: "jpeg", quality: 96, optimizeForSpeed: true }))
          .data,
        "base64",
      );
    }
    if (proof) {
      for (const f of row[0] === "shift-left"
        ? [73, 140, 190, 245, 281, 358, 483, 552, 597, 638, 744, 845, 921, 1176]
        : [73, 137, 200, 246, 299, 610])
        fs.writeFileSync(path.join(out, name + "-" + f + ".jpg"), await shot(f));
    } else {
      async function segment(key, a, z) {
        const ff = spawn(
          "ffmpeg",
          [
            "-v",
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
            "-threads",
            "2",
            "-crf",
            "17",
            "-preset",
            "veryfast",
            "-pix_fmt",
            "yuv420p",
            "-bf",
            "0",
            "-r",
            "30",
            key + ".mp4",
          ],
          { cwd: temp, stdio: ["pipe", "inherit", "inherit"] },
        );
        const done = once(ff, "close");
        for (let f = a; f < z; f++) if (!ff.stdin.write(await shot(f))) await once(ff.stdin, "drain");
        ff.stdin.end();
        if ((await done)[0]) throw Error(key);
      }
      if (shared) {
        if (row[3]) await segment("future", 387, 630);
        else
          for (const [key, a, z] of [
            ["intro", 0, 54],
            ["panic", 150, 174],
            ["relief", 312, 387],
            ["end", 387, 630],
          ])
            await segment(key, a, z);
      } else {
        await segment(name + "-problem", 54, 150);
        await segment(
          name + "-answer",
          174,
          row[0] === "shift-left" ? Math.round(shiftLeft.steps.at(-1).end * 30) : 312,
        );
        const parts = ["intro", name + "-problem", "panic", name + "-answer", "relief", row[3] ? "future" : "end"];
        fs.writeFileSync(path.join(temp, name + ".txt"), parts.map((s) => "file '" + s + ".mp4'").join("\n"));
        execFileSync(
          "ffmpeg",
          [
            "-v",
            "error",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            name + ".txt",
            "-c",
            "copy",
            "-movflags",
            "+faststart",
            path.join(out, name + ".mp4"),
          ],
          { cwd: temp },
        );
      }
    }
    await p.close();
    console.log(shared ? "shared" : name);
  }
  try {
    if (!proof && !process.env.REUSE) {
      await render(19, true);
      await render(3, true);
    }
    const jobs = list
      .map((_, i) => i)
      .filter((i) => !process.env.ONLY || process.env.ONLY.split(",").includes(String(i + 1)));
    async function worker() {
      while (jobs.length) await render(jobs.shift());
    }
    await Promise.all([worker(), worker(), worker()]);
  } finally {
    await b.close();
  }
})();
