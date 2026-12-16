"""Build the website assets and the local presentation from the same films."""
import argparse
import base64
import json
import subprocess
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ADS = Path(__file__).resolve().parent
ROOT = ADS.parent
# The website kept these filenames from the first series.
BASENAMES = {
    "quality-improvement": "flaky",
    "failed-build": "cause",
    "ai-written-code": "aicode",
    "fast-feedback-loop": "slowci",
}
# Two sketches illustrate the same solution.
SOLUTIONS = {"code-review": "code-review-rules"}


def catalogue():
    series = json.loads((ADS / "series.json").read_text())
    groups = json.loads((ADS / "audiences.json").read_text())
    films = {}
    for number, row in enumerate(series, 1):
        key, title = row[:2]
        name = BASENAMES.get(key, key)
        status = row[3] if len(row) > 3 else ""
        show = len(row) < 5 or row[4]
        films[key] = dict(
            id=key, title=title, solution=SOLUTIONS.get(key, key),
            preview=bool(status), badge=status if show else "",
            video=f"films/{name}.mp4", poster=f"films/{name}.jpg",
            master=f"{number:02}-{key}.mp4",
        )
    ordered = [key for group in groups.values() for key in group["films"]]
    if sorted(ordered) != sorted(row[0] for row in series) or len(set(ordered)) != len(series):
        raise ValueError("Each film must occur exactly once across all audiences")
    if len(set(f["video"] for f in films.values())) != len(series):
        raise ValueError("Two films share a filename")
    for group in groups.values():
        group["films"] = [films[key] for key in group["films"]]
    return groups


def player(groups):
    def uri(file, mime):
        return f"data:{mime};base64," + base64.b64encode(file.read_bytes()).decode()

    fonts = ROOT / "node_modules/@fontsource/ibm-plex-sans"
    page = (ADS / "player.html").read_text()
    for token, weight in [("@normal", 400), ("@bold", 600)]:
        path = fonts / f"files/ibm-plex-sans-latin-{weight}-normal.woff2"
        page = page.replace(token, uri(path, "font/woff2"))
    page = page.replace("@license", (fonts / "LICENSE").read_text())
    page = page.replace("@logo", uri(ROOT / "logo/fistron-lockup-on-dark.svg", "image/svg+xml"))
    return page.replace("FILM_GROUPS", json.dumps(groups).replace("<", r"\u003c"))


def encode(master, movie, poster):
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", master, "-an", "-map_metadata", "-1",
        "-vf", "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-preset", "veryfast", "-crf", "24", "-movflags", "+faststart", movie,
        "-vf", r"select=eq(n\,296),scale=1280:720:flags=lanczos",
        "-frames:v", "1", "-q:v", "3", poster,
    ], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--masters", type=Path, default=ADS / "out/series")
    parser.add_argument("--out", type=Path, default=ADS / "out/web")
    parser.add_argument("--check", action="store_true", help="Validate the playlists only")
    parser.add_argument("--render", nargs="+", metavar="FILM_ID",
                        help="Render selected films and export their web pairs and the full manifest")
    args = parser.parse_args()
    groups = catalogue()
    if args.check:
        return
    out = args.out
    (out / "films").mkdir(parents=True, exist_ok=True)
    films = {f["id"]: f for group in groups.values() for f in group["films"]}
    if args.render:
        import os
        import tempfile

        missing = set(args.render) - films.keys()
        if missing:
            parser.error(f"Unknown films: {sorted(missing)}")
        selected = [films[key] for key in dict.fromkeys(args.render)]
        numbers = ",".join(str(int(f["master"].split("-")[0])) for f in selected)
        with tempfile.TemporaryDirectory() as temp:
            env = dict(os.environ, ONLY=numbers, PARTS=temp, REUSE="")
            subprocess.run(["node", ADS / "series-render.js", args.masters], check=True, env=env)
    else:
        selected = films.values()
    for film in selected:
        encode(args.masters / film["master"], out / film["video"], out / film["poster"])
    (out / "audiences.json").write_text(json.dumps(groups, indent=2) + "\n")
    if not args.render:
        package(out, groups)


def package(out, groups):
    with ZipFile(out / "fistron-films-web.zip", "w", ZIP_DEFLATED) as bundle:
        for group in groups.values():
            for film in group["films"]:
                for key in ("video", "poster"):
                    bundle.write(out / film[key], film[key])
        bundle.writestr("index.html", player(groups))
        bundle.writestr("audiences.json", json.dumps(groups, indent=2) + "\n")
        bundle.write(ROOT / "LICENSE.md", "LICENSE.md")


if __name__ == "__main__":
    main()
