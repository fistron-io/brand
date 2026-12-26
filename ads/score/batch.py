# Scores a list of films and puts the result on copies of them.
#   SOUNDFONT=GeneralUser-GS.sf2 python3 ads/score/batch.py <dir with the films> <out dir> film,film,...
import json, os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import score as S
src, out, only = sys.argv[1:4]
cuts = json.load(open(os.path.join(HERE, "..", "cuts.json"), encoding="utf-8"))
scratch = tempfile.mkdtemp()
kinds = {f["id"]: ("film", None) for f in cuts["films"]}
kinds["retry"] = ("retry", None)
kinds.update({r["file"]: ("role", r["id"]) for r in cuts["roles"]})
os.makedirs(out, exist_ok=True)
report = {}
for name in only.split(","):
    kind, rid = kinds[name]
    video = os.path.join(src, name + ".mp4")
    fx = os.path.join(scratch, f"fx-{kind}-{rid}.wav")
    if not os.path.exists(fx):
        subprocess.run(["node", os.path.join(HERE, "fx.js"), kind, *([rid] if rid else []), fx], check=True)
    score, found = S.retry() if kind == "retry" else (S.film(video) if kind == "film" else S.role(video))
    track = os.path.join(out, name + ".wav")
    S.save(track, S.master(S.mix(score.render()), S.load(fx)))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", track, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", os.path.join(out, name + ".mp4")], check=True)
    os.remove(track)
    report[name] = found
    print(name, {k: [round(t, 2) for t in v] for k, v in found.items()}, flush=True)
json.dump(report, open(os.path.join(out, "events.json"), "w"))
