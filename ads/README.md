# The ad

A film of 21.8 seconds, 1920×1080 at 30 frames a second, without sound. Every frame is
drawn as SVG by `film.js` and filmed in Chromium; one story, told in a variant for each
solution it shows.

## The videos

They are not in git: they are attached to the release
[`ads-2026-12-06`](https://github.com/fistron-io/brand/releases/tag/ads-2026-12-06) of this
repository.

| Variant | Video |
| --- | --- |
| `flaky` | [fistron-ad-B1-flaky-16x9.mp4](https://github.com/fistron-io/brand/releases/download/ads-2026-12-06/fistron-ad-B1-flaky-16x9.mp4) |
| `cause` | [fistron-ad-B2-cause-16x9.mp4](https://github.com/fistron-io/brand/releases/download/ads-2026-12-06/fistron-ad-B2-cause-16x9.mp4) |
| `aicode` | [fistron-ad-B3-ai-code-16x9.mp4](https://github.com/fistron-io/brand/releases/download/ads-2026-12-06/fistron-ad-B3-ai-code-16x9.mp4) |
| `slowci` | [fistron-ad-B4-slow-ci-16x9.mp4](https://github.com/fistron-io/brand/releases/download/ads-2026-12-06/fistron-ad-B4-slow-ci-16x9.mp4) |

`storyboard.png` is a still from each scene of `flaky`, with its time.

## The story

The same in every variant. A small logo (the on-dark lockup) stands in the top left corner of
every scene but the end card; a bar across the top of a scene starts right of it.

| Time | Scene |
| --- | --- |
| 0–1.8 s | A tired face, 03:07 on the clock. |
| 1.8–4.2 s | Quick cuts to the screen that fails, and its error. |
| 4.2–5.6 s | A worse face, 04:12. |
| 5.6–6.7 s | Quick cuts again: another error, failed again. |
| 6.7–9.7 s | A desperate face, 05:40: "You didn't become an engineer for this, did you?" |
| 9.7–13.1 s | The room at night: the monitor shows the problem, Fištrónek flies in through the window: "Don't worry, Fištrónek will help you." |
| 13.1–16.1 s | Fištrónek finds the problem and fixes it: what he found on a card, the bar at the top turns from the problem to the fix (in `cause` to the cause found). |
| 16.1–18.6 s | A blissful face, 10:30, headphones on. |
| 18.6–21.8 s | The end card: "Elevate engineering potential." becomes "Elevate your 🫵 potential.", then Start your pilot and fistron.io. |

## The variants

A variant changes three things and nothing else: the quick cuts (the screens at 1.8–4.2 s and
5.6–6.7 s), the monitor in the room (9.7–13.1 s) and the scene of the fix (13.1–16.1 s).

| Variant | The problem | The fix shown |
| --- | --- | --- |
| `flaky` | The build fails, again and again, on retries. | A flaky test found and quarantined; the build passes. |
| `cause` | The same error, the third build in a row. | The commit that caused it found, and why. Its fix from CI is in development on fistron.io: a variant with the fix and its pull request comes when it is available and verified. |
| `aicode` | A huge pull request written by AI, approved unread, with TLS verification turned off. | The review finds it by the team's rule, before the merge. |
| `slowci` | A pipeline of 47 minutes that fails at its very last test. | Fast feedback: the fast tests first, the full suite later, proposed as a pull request. |

### Adding one

Each variant is one entry of `VARIANTS` in `film.js`, for one more solution of fistron.io:

1. `file`: the video's name, `B5-<what>`, the next number.
2. `cuts`: the quick cuts, each `[from, to, render, label]` at the skeleton's times (1.8,
   2.6, 3.5, 5.6 and 6.2 s), drawn with the screens there are (`scrFail`, `scrErr`, `scrPR`,
   `scrStamp`, `scrWait`) or a new one.
3. `screen`: the monitor in the room, a function of the time drawing inside x 560–1360,
   y 150–630.
4. `fix`: the scene of the fix (`fixScene`): `pose1` who finds it and `pose2` who fixes it
   (poses of `mascot/static/`, each also preloaded in `stage.html`), `bg` the screen behind,
   `barFail` and `barPass` the bar at the top (`found` when it ends at the cause, never at a
   pass), `card` the finding (heading, what, where), `cap` the two captions.

Then add its name to `NAMES` in `render.js`, render it and its storyboard, look at every
scene, and attach the video to a new release (`ads-<date>`) linked from this page.

## What the ad may say

- No made-up number of a result (faster, saved, fewer) and no customer. A number on a
  screen belongs to the scene: a build's number, a log line, the minutes of a pipeline.
- A variant shows only a solution that fistron.io lists as available, or says clearly that
  it is an illustration.
- Captions are short: two lines at most.

## Rendering

```sh
npm install
npx playwright install chromium
npm run ad -- cause        # one variant: ads/out/fistron-ad-B2-cause-16x9.mp4
npm run ad -- all          # every variant
npm run ad:storyboard -- flaky   # ads/storyboard.png
```

It needs IBM Plex Sans and IBM Plex Mono from npm (`@fontsource/ibm-plex-sans`,
`@fontsource/ibm-plex-mono`, latin and latin-ext for the š and the ó of Fištrónek),
Playwright with its Chromium, Noto Color Emoji installed in the system for the 🫵
(`fonts-noto-color-emoji` on Debian and Ubuntu; its npm build draws its glyphs as SVG, which
Chromium does not draw) and ffmpeg with libx264.

`stage.html` shows one frame, `frame(t)`, at a time. `render.js` films each scene frame by
frame and pipes it to ffmpeg, a file a scene, then joins them into one video in `ads/out/`,
which git ignores; `--out <dir>` writes elsewhere.

## The cut

`cuts.js` retells each solution film for a person who watches it once, and holds the hero's
teaser and the role films. It draws no story again: a film's faces, its problem, its answer
and its ending come from `series.js` and `shorts.js` as they are. Its texts are in
`cuts.json`.

A person watches these films. A film says what it is about before it starts, an answer plays
slower than it was drawn, a caption stays long enough to be read, each face stays as long
as the series shows it, and the ending is the series' own, frame for frame: "Elevate
engineering potential." to "Elevate your 🫵 potential.", then the call. Do not shorten it.

| Time | A solution film (26.6 s) |
| --- | --- |
| 0–2 s | The title: the logo and its line where the ending leaves them, and the solution's name under them. A solution that is not available yet says so here. |
| 2–3.8 s | The tired face. |
| 3.8–8.2 s | The problem, across the whole frame, with its caption. |
| 8.2–9 s | The face in panic. |
| 9–16 s | Fištrónek's answer, at 0.7 of the speed it was drawn. From 11.7 s the punchline, with the solution's name under it. |
| 16–18.5 s | The relieved face. |
| 18.5–26.6 s | The series' ending, as it is. A film of a solution that is not available yet says so in its corner and ends as the series' previews do. |

`retry` is the teaser of the homepage's hero, a loop of 23.5 seconds with no title: failed,
re-run, failed, re-run, passed (4.5 s); Flaky behind the checkbox (4 s); Fištrónek lifts it
and Flaky ends behind the tape (3.5 s); the card that says why it failed, a line at a time:
the same commit's three runs, the test, the reason (6 s); then the lockup, "Assured" alone,
and "not assumed." under it, and both stay. Its last frames lead back to its first, so the
loop has no seam; its still is the frame at six seconds.

The role films (`role-developer`, `role-quality-engineer`, `role-platform-engineer`,
`role-manager`) are 22.6 seconds each: the title with the role's question under the logo
(2.5 s), its Monday (4 s), Fištrónek's answer at half the speed it was drawn, the punchline
from its fourth second (8 s), and the series' ending.

A film of `cuts.json` names the film's file as fistron.io keeps it (`id`), its row of
`series.json` (`row`), its caption (`cold`) and its punchline (`punch`). A caption says
what its scene shows: a number or a name in it is the scene's own. Shift-left keeps its
own film of five steps.

The films have sound. `cuts-sound.js` makes every sound from sines and noise: there is no
recording, no library sound and no voice. Under the whole film runs music at 120 beats a
minute: light while the problem is on, climbing as the face panics, the full band from
Fištrónek's answer to the end, where one last chord rings. Over it, quieter, an effect marks
what happens: a buzzer for a failure, a click, Fištrónek's arrival, a chime at the punchline.
`cues()` in `cuts.js` says what is heard and when, and which bar of the music is what, beside
the timing of the scenes. The ending's picture stays as it is. A film that plays by itself on
a page plays muted; the sound is for a visitor who starts it.

The same bars can be played by another band. The styles are in `cuts-sound.js`: `drive` is a
dance band, `cartoon` a tuba and a xylophone that swing, `dynamic` a band in a hurry, `pro`
the quiet band of a product film. `MUSIC` in `cuts.js` names the series' own.

`score/` is a trial of another music for the cut, in review: sampled instruments instead of
sines, written to the picture. It is tense while the problem is on, turns when Fištrónek
answers, marks the punchline and is calm under the ending; where red or green appears on
the stage, found from the film's own frames, a kettledrum or a bell marks it. It needs a
General MIDI SoundFont, which this repository does not hold: `SOUNDFONT` names the file.

```sh
node ads/cuts-render.js ads/out/cuts            # every film, 1280x720, with its still
ONLY=flaky,retry node ads/cuts-render.js ads/out/cuts
node ads/cuts-render.js ads/out/cuts --proof    # stills of each scene instead
node ads/cuts-render.js ads/out/cuts --silent   # without the sound track
MUSIC=cartoon node ads/cuts-render.js ads/out/try   # the music in another style
SOUNDFONT=GeneralUser-GS.sf2 python3 ads/score/batch.py ads/out/cuts ads/out/scored flaky,retry
SIZE=1920 node ads/cuts-render.js ads/out/masters
```

A frame is filmed once its pictures are decoded and painted. Look at every scene of a
film that changed before it goes to the website.

## Visual shorts

Each 18-second short opens on a tired engineer. The problem appears at 1.8 s,
panic sets in at 5 s and Fištrónek steps in at 5.8 s. The engineer smiles at
9.5 s. The original Elevate animation begins at 12 s with longer holds on
both lines of the tagline. The first four stories use the same examples as the ad. The others show
log filtering for AI, signed audit evidence and a migration rehearsal.
Use the ONLY environment variable to render a subset, for example
`ONLY=tokens,audit,migration node ads/shorts-render.js ads/out`.

After installing the dependencies above, run `node ads/shorts-render.js ads/out`.
Set `CHROMIUM` to a system Chromium executable to use it instead of Playwright's
bundled browser. Add `--proof` after the output directory for stills. The renderer
serves the stage locally through Playwright request interception.

## Fast Feedback Loop pilot

Run `node ads/shorts-render.js ads/out --pilot` for the 21-second pilot.
Add `--proof` to sample the scenes. The pilot shows one way to get a failure
back to the engineer while the full suite runs. Its title names the feature.
At 12.9 seconds the lockup and Assurance as a Platform (AaaP) rise together and stay visible as
the original Elevate sequence and call to action appear.

## Solutions series

The series uses the approved pilot timeline. Each row of `series.json` holds
the solution slug, film title, sketch or pose, and any pre-release status. A fifth value of `false` hides the status badge while retaining the solutions call to action.
Check the rows against the [solutions catalogue](https://fistron.io/solutions/)
before publishing. Pre-release films point to the solutions page.
Keep them separate from films for available features on the site.

Run `node ads/series-render.js ads/out/series` after the setup above. Add
`--proof` for six stills per film. To render a selection, set `ONLY=1,5,20`
using one-based positions. Set `PARTS` to store intermediate clips outside
the output directory. Set `REUSE=1` only if the shared intro, reaction and
ending clips are already present and unchanged. The renderer accepts
`CHROMIUM` just like the shorts renderer. Each final movie is silent
Full HD at 30 fps. The problem starts at 1.8 s, the feature at 5.8 s,
the engineer's relief at 10.4 s and the platform signature at 12.9 s.

### Website and presentations

To produce the review and documentation films from the repository root
after the [rendering setup](#rendering), run the following command.

```sh
python3 ads/package-series.py --render code-review documentation-from-code
```

Take the MP4 and JPEG pairs from `ads/out/web/films/` and the full playlist
manifest from `ads/out/web/audiences.json`. This selection skips all other
renders. The full build below also writes `fistron-films-web.zip`.

Unpack the full archive and open `index.html`. The Engineering and
Management & Organization playlists follow [audiences.json](audiences.json).
The player stops after each film by default. **Show feature** pauses on the
example for a live demo. The archive works offline.

For the site, read the expanded `audiences.json` in the archive. Each film
has an `id`, a `solution` matching the website catalogue, and relative
`video` and `poster` paths. Pick one film per solution and copy just its
MP4 and JPEG to `public/films/`. Keep the site's capability status as the
source of truth for previews. A hidden badge does not change availability.
Preserve the existing featured order.

| Film ID | Website solution | What the film shows |
| --- | --- | --- |
| `code-review` | `code-review-rules` | Fištrónek suggests returning a boolean directly instead of branching. The example follows [Google's guidance on complexity](https://google.github.io/eng-practices/review/reviewer/looking-for.html#complexity). |
| `code-review-rules` | `code-review-rules` | The team's naming convention. Keep this alternative in the presentation. |
| `documentation-from-code` | `documentation-from-code` | Code, tests and CI change. Fištrónek turns the CI retry setting into a README draft for review. |

When using the complexity example, set the website film ID to `code-review`
and keep the solution ID `code-review-rules`. Update the film descriptions
with the selected examples. The documentation film shows two retries on
failure.

To check the playlists or rebuild the archive after rendering the series,
run these commands from the repository root with Python 3 and ffmpeg installed.

```sh
python3 ads/package-series.py --check
python3 ads/package-series.py --masters ads/out/series --out ads/out/web
```

The archive contains silent H.264 films at 1280 × 720, posters, the expanded
manifest, the player and the licence. Keep the rendered files in the release.

### Shift-left

Shift-left is easy to say, hard to do – this is how

The Engineering film follows a cart change from review to installation.
Both cuts give each of the five steps four seconds. The 35-second website
film holds “This is how.” from 4 to 7 seconds. The chapters begin at 7, 11,
15, 19 and 23 seconds. The 40-second presentation in the `extended/` folder
starts its first step at 9.4 seconds. Each cut has its own player and chapter
timings. Use the JSON from the same directory as the player.

```sh
python3 ads/package-series.py --render shift-left --out ads/out/shift-left
```

Open `shift-left.html` in the output folder or unpack the
`fistron-shift-left` artifact from the Review solution films workflow.
Copy `films/shift-left.mp4` and `films/shift-left.jpg` into `public/films/`.
Use `shift-left.yaml` for the item in `src/content/en/films.yaml`.
Use the numbers to seek and the labels to open the corresponding feature.
The links live in the player and in `shift-left.json` alongside the MP4.
For a website integration, keep the chapter links accessible when the
video is paused or has ended. Highlight the step from `start` inclusive
to `end` exclusive in seconds. Use `href` as the feature link.

The fourth step carries the website's development status for PR installation.
The last step proposes a review rule for human consideration. The current
status of each underlying solution belongs to the website catalogue.
