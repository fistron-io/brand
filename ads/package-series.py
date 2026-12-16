"""Build the website assets and the local presentation from the same films."""
import argparse
import copy
import base64
import json
import subprocess
import tempfile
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
    shift = json.loads((ADS / "shift-left.json").read_text())
    steps = shift["steps"]
    if not steps or abs(steps[-1]["end"] + 10.6 - shift["duration"]) > .001:
        raise ValueError("Shift-left must include the engineer and the full signature")
    for i, step in enumerate(steps):
        if step["start"] >= step["end"] or (i and steps[i - 1]["end"] != step["start"]):
            raise ValueError("Shift-left steps must be ordered and contiguous")
        if not step["href"].startswith(("https://fistron.io/", "https://docs.fistron.io/")):
            raise ValueError("Missing Fistron link")
    if len(steps) != 5 or any(abs(s["end"] - s["start"] - 4) > .001 for s in steps):
        raise ValueError("Shift-left needs five four-second chapters")
    if "shift-left" not in groups[shift["audience"]]["films"]:
        raise ValueError("Shift-left audience must match the playlist")
    films["shift-left"].update(shift)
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


def shift_page(out, film):
    groups = {"engineering": {"name": "Engineering", "films": [film]}}
    snippet = [f"- id: {film['id']}", f"  solution: {film['solution']}", f"  audience: {film['audience']}"]
    for field in ("label", "shows"):
        snippet.append(f"  {field}: {json.dumps(film[field], ensure_ascii=False)}")
    (out / "shift-left.yaml").write_text("\n".join(snippet) + "\n")
    (out / "shift-left.html").write_text(player(groups))
    (out / "shift-left.json").write_text(json.dumps(film, indent=2, ensure_ascii=False) + "\n")


# Retain every frame of the five steps in both cuts. Only the opening,
# reaction and signature change speed for the 35-second website film.
def web_cut():
    # "This is how." runs from 4 to 7 seconds on the website.
    cuts = [(0, 54, 27), (54, 150, 78), (150, 174, 15), (174, 282, 90)]
    cuts += [(282, 882, 600), (882, 957, 45), (957, 1200, 195)]
    if sum(count for _, _, count in cuts) != 1050:
        raise ValueError("Expected 35 seconds at 30 fps")
    conditions = []
    for start, stop, count in cuts:
        pos = f"(n-{start})"
        rate = f"*{count}/{stop-start}"
        tick = f"ceil(({pos}+1){rate})-ceil({pos}{rate})"
        conditions.append(f"between(n,{start},{stop-1})*({tick})")
    return "select='" + "+".join(conditions) + "',settb=1/30,setpts=N,"


def web_metadata(film):
    web = copy.deepcopy(film)
    offset = film["steps"][0]["start"] - 7
    web.update(duration=35, posterTime=round(film["posterTime"] - offset, 1))
    for step in web["steps"]:
        for key in ("start", "end"):
            step[key] = round(step[key] - offset, 1)
    return web


def export_shift(master, out, film):
    extended = out / "extended"
    (extended / "films").mkdir(parents=True, exist_ok=True)
    encode(master, extended / film["video"], extended / film["poster"], round(film["posterTime"] * 30))
    shift_page(extended, film)
    web = web_metadata(film)
    # A final stream copy preserves the last sample's duration on FFmpeg 7.
    with tempfile.TemporaryDirectory() as temp:
        movie = Path(temp) / "short.mp4"
        encode(master, movie, out / web["poster"], round(web["posterTime"] * 30), web_cut())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", movie, "-c", "copy",
                        "-movflags", "+faststart", out / web["video"]], check=True)
    shift_page(out, web)
    film.update(web)


def encode(master, movie, poster, poster_frame=296, edit=""):
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", master, "-an", "-map_metadata", "-1",
        "-vf", edit + "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-preset", "veryfast", "-crf", "24", "-movflags", "+faststart", movie,
        "-vf", edit + rf"select=eq(n\,{poster_frame}),scale=1280:720:flags=lanczos",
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
        if film["id"] == "shift-left":
            export_shift(args.masters / film["master"], out, film)
        else:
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
        bundle.write(out / "shift-left.json", "shift-left.json")
        bundle.write(out / "shift-left.yaml", "shift-left.yaml")
        bundle.write(out / "shift-left.html", "shift-left.html")
        bundle.writestr("index.html", player(groups))
        bundle.writestr("audiences.json", json.dumps(groups, indent=2) + "\n")
        bundle.write(ROOT / "LICENSE.md", "LICENSE.md")


if __name__ == "__main__":
    main()
