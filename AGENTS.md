# Working on Fistron's brand

Instructions for people and coding agents changing the brand: logo,
wordmark, colour and type tokens, the mascot Fištrónek and the status
icons. The README describes each and the voice.

## Set up and build

```bash
npm install
pip install -r scripts/requirements.txt
python3 scripts/build.py          # every generated file from its source
python3 scripts/check_readme.py   # what CI runs on each pull request
```

PNG icons need `rsvg-convert` (librsvg).

## Rules

- Change the sources (`tokens/tokens.json`, `scripts/*.py`), never the
  generated files; regenerate and commit both.
- A new pose reuses the skeleton in `scripts/skeleton.py` and goes into
  `scripts/poses.py`; it stays calm and readable when still.
- Status icons and their colours are fixed; a consumer copies files and
  keeps their names.
- The README names only what exists, and nothing that ages (a date, a
  count).
- The voice: English first, short concrete sentences, exact where it
  matters (claims, statuses, prices, compliance and legal are never a
  joke), humour in the details, the films and Fištrónek's captions. Never
  name a real customer, employer or person as an example.
- Commits: one change each, subject `type(scope): what` in ASCII, no tool
  or assistant attribution. A change comes as a `git format-patch` file or
  a pull request; only the maintainer merges.
