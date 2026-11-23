"""The README names what exists, and nothing that ages (Fistron's finding
131): the poses of its table are the animated poses in mascot/, each with
its still and on-dark versions; the heads of its table are in status/; each
file it names in backticks is there; no date and no count of what grows.

Run: python3 scripts/check_readme.py (it checks itself first). Standard
library only, so it runs before anything is installed."""

from __future__ import annotations

import re
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOPS = ("logo/", "mascot/", "status/", "tokens/", "scripts/")
CODE = re.compile(r"`([^`\n]+)`")
DATE = re.compile(r"\b20\d\d-\d\d-\d\d\b")
# a count of poses or icons: it ages with the next one drawn
COUNT = re.compile(
    r"\b(\w+-?\w*|\d+)\s+(animated\s+)?(poses|status icons)\b", re.IGNORECASE
)
NUMBERS = {
    "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven",
    "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
    "twenty", "thirty", "forty", "fifty",
}


def _table(text: str, heading: str) -> list[str]:
    """The first column of the first table under ``heading``."""
    part = text.split(heading, 1)[-1] if heading in text else ""
    section = re.split(r"\n#{1,6} ", part, maxsplit=1)[0]  # up to the next heading
    rows = re.findall(r"^\| ([^|]+?) \|", section, re.MULTILINE)
    return [r.strip("` ") for r in rows if r.strip() not in ("Pose", "State", "Asset", "Path", "---")]


def problems(root: Path) -> list[str]:
    text = (root / "README.md").read_text(encoding="utf-8")
    found: list[str] = []
    animated = (root / "mascot").glob("fistronek-*.svg")
    drawn = {p.name.removeprefix("fistronek-").removesuffix(".svg") for p in animated}
    listed = _table(text, "## Fištrónek, the mascot")
    for pose in sorted(drawn - set(listed)):
        found.append(f"the pose {pose} is drawn but not in the README's table")
    for pose in sorted(set(listed) - drawn):
        found.append(f"the README's table names the pose {pose}, which mascot/ has not")
    for pose in sorted(drawn & set(listed)):
        for still in (f"fistronek-{pose}.svg", f"fistronek-{pose}-on-dark.svg"):
            if not (root / "mascot" / "static" / still).is_file():
                found.append(f"mascot/static/{still}: the still version is missing")
    for state in _table(text, "### The head in a big state"):
        for head in (f"head-{state}.svg", f"head-{state}-on-dark.svg"):
            if not (root / "status" / head).is_file():
                found.append(f"status/{head}: the README's head is missing")
    for span in CODE.findall(text):
        for path in re.split(r"\s*/\s*(?=-)|\s+", span):
            if not path.startswith(TOPS):
                continue
            pattern = re.sub(r"<[^>]+>", "*", path).rstrip("/")
            if not list(root.glob(pattern)):
                found.append(f"{path}: no such file")
    for hit in DATE.findall(text):
        found.append(f"{hit}: a date ages, it belongs to the commit")
    for number, _, what in COUNT.findall(text):
        if number.lower() in NUMBERS or number.isdigit() or "-" in number:
            found.append(f"{number} {what}: a count ages with the next one drawn")
    return found


def _check_itself() -> None:
    """The check finds what no longer exists: a pose, a head, a file, a date, a count."""
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "mascot" / "static").mkdir(parents=True)
        (root / "status").mkdir()
        for name in ("fistronek-main.svg", "fistronek-new.svg"):
            (root / "mascot" / name).write_text("<svg/>")
        (root / "mascot" / "static" / "fistronek-main.svg").write_text("<svg/>")
        (root / "mascot" / "static" / "fistronek-main-on-dark.svg").write_text("<svg/>")
        (root / "README.md").write_text(
            "## Fištrónek, the mascot\n\nTwelve poses.\n\n| Pose | Moves | Use |\n| --- | --- | --- |\n"
            "| main | blinks | default |\n| gone | waves | old |\n\n"
            "### The head in a big state\n\n| State | Head | Box |\n| --- | --- | --- |\n| passed | x | y |\n\n"
            "## Layout\n\n`logo/fistron-mark.svg`, as of 2026-11-18\n"
        )
        said = problems(root)
    expected = [
        "the pose new is drawn but not in the README's table",
        "the README's table names the pose gone, which mascot/ has not",
        "status/head-passed.svg: the README's head is missing",
        "status/head-passed-on-dark.svg: the README's head is missing",
        "logo/fistron-mark.svg: no such file",
        "2026-11-18: a date ages, it belongs to the commit",
        "Twelve poses: a count ages with the next one drawn",
    ]
    assert said == expected, said


if __name__ == "__main__":
    _check_itself()
    found = problems(ROOT)
    for problem in found:
        print(f"README.md: {problem}", file=sys.stderr)
    sys.exit(1 if found else 0)
