# Fistron

Fistron is the end-to-end autonomous Assurance as a Platform (AaaP). It works on top of the tools a team already has and proves quality and compliance with evidence. The name comes from the Czech *fištrón*: wit, knowing how to do it. Motto: **Assured, not assumed.** Principle: **Deterministic where it counts. AI where it helps.**

This repository is the single source of the Fistron brand: logo, wordmark, colours, type, the mascot Fištrónek (with Flaky) and the status icons used in the product GUI, on fistron.io and in the docs. Colour tokens match `src/styles/tokens.css` of the fistron.io repository.

## Voice

- English first. Short, concrete sentences. Say what Fistron does and what evidence backs it.
- Exact where it matters: claims, statuses, prices, compliance and legal are never a joke. The hero names the visitor's pain in plain words. A section headline may be dry if every word of it is literally true.
- Humour lives in the details, the films and Fištrónek's captions: 404 pages, empty states, easter eggs, QE self-irony (flaky tests, "green" pipelines).
- Don't name a founder's employer or its products as examples or customers. Use Uyuni or generic examples.
- Not yet built? Say "In development", don't hide it.

Do: "2 checks failed. Fištrónek found the commit that broke them." Don't: "Oops! Something went wrong 😬".

## Colour

Indigo carries the brand, leaf is the one accent and always means "checked / OK". Use the role tokens (`surface-page`, `surface-card`, `heading`, `ink`, `muted`, `btn-*`), not raw hexes; they flip for the dark theme.

- Text: `ink` on `surface-page` and `paper` (16:1); `muted` for captions (6.7:1); `leaf-text`, never `leaf`, for green text (5.3:1).
- `leaf` is a fill: the checkbox, passed status, success. White on leaf is 3.05:1, so it is for the tick and large glyphs only, never body text.
- `pending` is for icons and borders (3.2:1), not text.
- `night` bands use `on-dark` / `on-dark-muted` text and the on-dark logo.
- Status colours (`status-*`) appear only inside status icons, always with their shape (tick, X, stripes, dash, "!"), so they read without colour.

## Type

IBM Plex Sans (400, 500, 600) and IBM Plex Mono (400). The website self-hosts them via `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono`; anything else can load them from Google Fonts. Headings 600 with negative tracking (`h1`, `h2`), body 400 at 17px / 1.6, test ids and commands in mono (`code`). The wordmark is the only place weight 500 is used.

## Logo

The mark is **Fištrónek's head in one colour holding the green checkbox**. Print uses two colours at most: indigo and leaf. The eye and the gap around the checkbox are holes, not white ink, so the mark sits on any ground.

| Asset | Use |
| --- | --- |
| `logo/fistron-mark.svg` | Favicon, app icon, avatar, merch. Indigo head, leaf checkbox. |
| `logo/fistron-mark-on-dark.svg` | On `night` or photos: white head, leaf checkbox. |
| `logo/fistron-mark-one-colour.svg` | One-colour print: stamp, engraving, embroidery. The tick is cut out. |
| `logo/fistron-wordmark.svg` / `-on-dark.svg` | "Fistron" with the checkbox above the s. |
| `logo/fistron-lockup.svg` / `-on-dark.svg` | Mark + wordmark, both with their checkbox. Header, slides, documents. |

Rules:
- Clear space: the height of the checkbox on every side. Minimum size: mark 16px, wordmark 64px wide, lockup 120px wide.
- Don't recolour the head (indigo, white or one ink only), don't outline it, don't add the eyebrow or other pose details to the mark, don't put the checkbox anywhere else.
- No effects: no shadow, gradient, rotation or stretching.

## Co-branding: a customer's logo beside Fistron's

An organisation may put its own logo beside Fistron's and, from Business, its colours on Fistron's interface (Fistron ADR 0168). It is co-branding, never a white label: that stays with the partners' OEM channel (ADR 0064).

- **Placement:** the customer's logo left of Fistron's wordmark, a 1px divider in `line` between them, the clear zone on each side of the divider the wordmark's checkbox height (12px in the 28px header). The customer's logo is never taller than the wordmark's height and never wider than 160px in the header.
- **The customer's logo** is shown as the customer gave it: never recoloured, cropped or redrawn by Fistron. Without a dark variant it stands on a white plate in the dark theme.
- **The customer's colours** go only to role tokens: `accent` (the primary buttons, links and the brand's borders, its text white or `ink` by contrast), `heading` and `surface-page`, each for the light and the dark theme, readable at WCAG AA (4.5:1 for text) or moved until they are.
- **Never recoloured by a customer:** the wordmark and the mark, Fištrónek (`crow-*`), the status icons and the `status-*` colours, the checkbox. A green box is passed and a red X box is failed for every organisation.

## Wordmark

"Fistron" set in IBM Plex Sans 500, tracking -0.01em, with the brand checkbox **above the s**: the checkbox is 0.32em square and its bottom edge is level with the bottom edge of the dot on the i, so the two sit on one line and the box rises above the F. Use the SVG asset; when it must be live text (the website header at 26px), wrap the s in a relatively positioned span and place the checkbox with `position: absolute; left: 50%; top: 0.105em; width: 0.32em; height: 0.32em; transform: translateX(-50%)` (the span's content area starts 1.0385em above the baseline in IBM Plex Sans, and the dot's bottom edge is 0.613em above it: 1.0385 - 0.613 - 0.32 = 0.105em). The old placement where the ® would sit is retired.

## The checkbox

One shape is the brand: a rounded square, corner `radius-checkbox` (22.5% of the side), leaf fill, white tick with round caps and joins. The same box, in other colours and with other glyphs, is every status icon. Don't draw ticks without the box, and don't use the leaf box for anything but "checked / passed / OK".

## Fištrónek, the mascot

A crow in the "C" style: flat fills in two indigo shades (`crow-body`, `crow-wing`), beak `crow-beak`, a 3px `crow-outline` around every shape (light outline on dark pages, so no glow or rim effect is needed). He is built from eight parts (body, head, tuft, beak, eye with brow, wing, tail, legs) on one skeleton, so a new pose reuses them.

A pose moves as many parts as its story needs (he sips, the checkbox hops, he blinks; he paces on both legs and looks at his watch). `mascot/fistronek-<pose>.svg` are animated and follow the page theme through `--crow-outline`, `--crow-leg` and `--color-indigo` when inlined; `mascot/static/` holds still versions for light grounds and `-on-dark` versions for dark grounds:

| Pose | Moves | Use |
| --- | --- | --- |
| main | blinks, checkbox pops | default, all good |
| investigating | wing with the magnifier | RCA, analysis running |
| skeptical | Flaky hops | review, doubtful result |
| chase | wing flaps, Flaky runs | flaky tests, quarantine |
| telescope | wing with telescope | predictive quality, roadmap |
| broom | sweeps | Suite Health, removing tests |
| stamp | stamp presses, checkbox pops | approvals, certification |
| conductor | baton, notes float | orchestration |
| chef | stirs, steam | setup wizard, "cooking" |
| desk | types, task gets ticked | local UI, reports |
| quarantine | Flaky shakes behind tape | quarantined tests |
| working | hammers a checkbox that is not finished yet | "In development", beside its label (28px at least) |
| lightbulb | the bulb lights up | wit, ideas: Why Fistron |
| cloud | floats on a platform's cloud, a checkbox to offer | platform partners, hosted services |
| abacus | a bead slides | counting active committers: pricing |
| journey | the road passes under him | the roadmap, a journey's steps |
| clipboard | the last item gets its tick | what a plan or a list includes |
| coffee | leans on the finished checkbox, hammer put away, sips from a mug | "Available now", beside its label, the same size and place as `working` |
| redpen | red pen over a diff, with glasses; the pen scribbles | PR/MR review, the team's rules, AI code review |
| teacher | graduate's cap, a blackboard; the pointer taps | Become a developer, Line by line, the learning path |
| empty | looks into an empty box; a moth flies out | empty states: no runs, findings or projects yet |
| hourglass | an hourglass; the sand runs | a long wait: an analysis runs, an agent collects evidence |
| lost | holds the map upside down; a question mark floats | page not found, no permission |
| megaphone | a megaphone; sound waves | reporting a problem in Fistron |
| juggle | juggles three checkboxes; they hop | everything passed: a big summary, the end of a guide |
| memory | a filing cabinet, a card in his wing; a drawer slides | Fistron Memory |
| scales | scales with two models; they tilt | choosing a model, benchmarking models |
| remote | a remote control; a small agent drives | agents, endpoints |
| alarm | a nightcap; the alarm clock rings | schedules, nightly runs |
| piggy | a piggy bank; a coin drops | tokens saved, usage and credit |
| suitcase | a straw hat and a suitcase with stickers; the case swings | Software Migration Assurance |
| plane | throws a paper plane with a checkbox; it glides | Distributed Continuous Verification |
| newspaper | the morning paper with the results; the sun rises | the Daily CI review |
| grow | waters a plant with a checkbox for a flower; it grows | Expand and grow your business |
| enjoy | headphones on, smiling with his eyes shut, types on his laptop; its check pops, notes float, a heart pops | enjoying the work: the time people get back for what they enjoy and do best |
| waiting | paces left and right on both legs, stops and looks at the watch on his wing | a feature's page while its work runs, beside the spinner, with the step and the expected end |
| debating | asks "?" with his beak and his wing; the model's chip answers "…" and he tilts his head to listen | a chat while it asks a model, each round one call; still, both bubbles stay. Wider than a pose (320 × 185): the model stands beside him at his usual size |

Rules: a pose moves as many parts as its story needs (the earlier poses, drawn when one part moved, stay as they are until one is redrawn); loops are calm (0.35-3.5 s) and nothing flashes; everything stops under `prefers-reduced-motion`, and the still pose reads on its own. He illustrates, he never replaces a status icon, and he never appears in a headline, in a table's row or beside a price; the green checkbox means only checked, passed, OK. On a pricing page he illustrates a section beside its heading, works (`working`) beside what is in development and has his coffee (`coffee`) beside what is available now; the status icon beside the label stays and does not move. `hourglass` illustrates a long wait, never instead of the `running` icon, which stays in rows and chips; `waiting` stands beside a feature page's spinner while its work runs, never instead of it, and gives way to the head (passed or frowning) when the work ends. The figures in his lines (40 MB, 02:00, "last March") are examples: a page gives the real value it knows, else leaves the figure out.

### His props

Small still things he holds or uses beside a pose in the product chat's short animations: the page that uses one moves it, never longer than the step it shows, and nothing moves under `prefers-reduced-motion`. `mascot/props/<prop>.svg` follows the page's outline when inlined; `mascot/props/<prop>-on-dark.svg` is for dark grounds. `mascot/props/preview.html` shows each beside the poses it goes with. One style for every prop, as his poses: an outline around every shape and filled details in his colours; on a dark ground the glasses are their rims alone.

| Prop | Goes with | Use |
| --- | --- | --- |
| plane | plane | a step that sends: a fix, a test, a reply to its repository, in flight |
| plane-landed | plane | what it took arrived: the green check only then; a step that went wrong shows him still, no plane |
| binder | desk, clipboard | a step that saves or keeps: a result, a plan, a decision |
| scroll | investigating, newspaper | a long log read |
| glasses | redpen | a review |
| watch | waiting, hourglass | waiting for a CI run or a pipeline |

**Flaky** is the flaky-test gremlin: a round, spiky creature split down the middle, red (`status-failed`) left and leaf right. He appears only with the flaky state or in the mascot's scenes, never as a generic error.

## Status icons

Rounded squares on a 24 grid (20px box, `radius-checkbox`), in `status/status-<state>.svg`, animated by the classes in `status/status.css` when inlined; `status/animated/status-<state>.svg` carry their animation inside and move even as `<img>`. Shape tells the state; colour confirms it.

| State | Icon | Moves |
| --- | --- | --- |
| passed / met | leaf box, white tick | no |
| failed / not met | red box, white X | no |
| flaky | Flaky, half red / half green | wobbles, halves swap |
| quarantined | yellow box, ink hazard stripes | stripes drift slowly |
| running | pending outline, indigo arc | spins |
| pending / not run | pending outline, three dots | dots pulse |
| skipped | `control` box, dash | no |
| manual / not observed | dashed pending outline, dot | no |
| warning / needs input | amber box, ink "!" | no |

Rule: **only states that can still change on their own move**; final states are still. Sizes 16, 20 and 24px in tables and chips, 32px in legends.

### The head in a big state

In big summaries, empty states and notifications the state is told by the head, on the mark's 48 grid, in `status/head-<state>.svg` (inlined, the head takes the page's colour through `currentColor`) and `status/head-<state>-on-dark.svg` (white head, for `<img>` on dark grounds):

| State | Head | Box |
| --- | --- | --- |
| passed | the mark's head | leaf checkbox, white tick |
| failed | frowning: the top of the eye cut on a slant down to the beak, the tuft laid back, the beak turned down | red box, white X |
| attention | frowning, as failed | amber box, ink "!", as `warning / needs input`: something was found that needs a person, and it can be fixed |
| unknown | the mark's head | dashed `pending` outline with a dot, as `manual / not observed` |

The frowning head is a state, never the logo: the mark keeps its one face. The heads do not move. 32px at least, always beside a text that says the state; never in a table's row, where the status icons stand.

## Repository layout

| Path | What |
| --- | --- |
| `tokens/tokens.json` | The tokens (source). Colours with light and dark values, type scale, spacing, radii. |
| `tokens/tokens.css` | Generated CSS custom properties. Names follow the fistron.io stylesheet: colours get a `color-` prefix (`--color-indigo`), except `surface-*`, `btn-*`, `status-*` and `crow-*`. Dark values under `[data-theme="dark"]` and `prefers-color-scheme: dark`. |
| `logo/` | Marks, wordmark, lockup, `favicon.svg` (follows the system theme), `favicon-32.png`, `app-icon.svg`, `apple-touch-icon.png`, `app-icon-512.png`. |
| `mascot/` | The animated poses, `fistronek.css` (their animation), `static/` still versions, `props/` his props and their preview. |
| `status/` | The status icons and `status.css` (their animation) for inlining in the GUI; `status/animated/` the same icons with the animation inside the file, for `<img>` (website, docs, README). The four heads of a big state (`head-passed`, `head-failed`, `head-attention`, `head-unknown`) and their `-on-dark` versions. |
| `scripts/` | The generators every file above comes from. |
| `ads/` | The ad: its film drawn frame by frame, rendered with `npm run ad`, its story, its variants and how to add one in `ads/README.md`. The videos are attached to this repository's releases, not kept in git. |

## Using it

Copy the files you need into the consuming repository (website `public/`, GUI assets) and keep their names, so a later update is a plain copy. Inline SVG when it must animate or follow the theme; `<img>` shows the still default. Public URLs for quick use: `https://raw.githubusercontent.com/fistron-io/brand/main/<path>`.

## Building

```sh
npm install
pip install -r scripts/requirements.txt
python3 scripts/build.py
```

Change the sources (`tokens/tokens.json`, `scripts/*.py`), never the generated files. `python3 scripts/check_readme.py` checks that this README names the poses, heads and files there are, and nothing that ages (a date, a count); the CI runs it on each pull request. The wordmark is outlined from IBM Plex Sans 500 (`@fontsource/ibm-plex-sans`); PNG icons need `rsvg-convert` (librsvg). A new pose reuses the skeleton in `scripts/skeleton.py` and goes into `scripts/poses.py` (as many moving parts as its story needs; calm and readable when still).

## Licence

The Fistron name, logo, wordmark and mascot are not licensed for reuse; see `LICENSE.md`.
