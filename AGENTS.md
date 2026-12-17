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
python3 scripts/engineering_practices.py check   # and this: the practices' copy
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
- The voice: English first, short concrete sentences, serious where it
  matters, humour in the details. Never name a real customer, employer or
  person as an example.
- Commits: one change each, subject `type(scope): what` in ASCII, no tool
  or assistant attribution. A change comes as a `git format-patch` file or
  a pull request; only the maintainer merges.

<!-- engineering-practices:begin sha256=db4835ccb076185a420b7410a3a99951ee2e3ba36aa98283116751844e5cc1b2 copied from Fistron's knowledge base: change it there and run its sync, never here -->
## Engineering practices

Fistron is written by Google's engineering practices, the pack its own
review ships (`google-eng-practices@1`):

- A function does one thing and stays small enough to follow, within the
  limits of the pack's rule `complexity.functions`. Where a repository's
  CI reports the functions over them, a new function stays within them,
  and a function over them does not grow.
- A name says what the thing is. Branching stays shallow: return early.
- A shared rule lives in one place. Logic is not copied without a reason
  said beside the copy.
- No abstraction before a second use needs it.
- A comment says why, not what the code does.
- A fix comes with the regression test that fails without it.
- A refactoring changes no behaviour and no public interface, and comes
  apart from a change of behaviour.
- A change is small and can be reverted alone.
- Every change leaves the code's health as it was or better.
<!-- engineering-practices:end -->
