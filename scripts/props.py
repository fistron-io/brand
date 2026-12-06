"""Fištrónek's props: small things he holds or uses in a short animation of the product's
chat (Fistron's finding 645), drawn apart from his poses so that a page moves them beside a
pose: the paper plane he sends to a repository, the binder he files a page into, the long
log's scroll, the reviewer's glasses and the watch he looks at while the CI runs.

The same style as his poses, one for every prop: a 2.5px outline around every shape
(``outline``: the page's ``--crow-outline`` when inlined, light on dark grounds) and filled
details in his colours, indigo, a pale blue and leaf, with white paper; the glasses on a dark
ground are their rims alone. The plane's green check is drawn only once it landed. Each is still: the page that uses it moves it, and nothing moves under
``prefers-reduced-motion``."""

INDIGO = "#24305e"
INDIGO_DARK = "#1a2347"
LEAF = "#3fa66b"
PAPER = "#ffffff"
LINES = "#8a90a6"
GLASS = "#dfe5f5"
LIGHT_OUTLINE = "var(--crow-outline, #1b2033)"
DARK_OUTLINE = "#c3cae0"


def _o(outline, width=2.5):
    return (f'stroke="{outline}" stroke-width="{width}" stroke-linejoin="round" '
            'stroke-linecap="round"')


def plane(outline):
    """The paper plane he sends to a repository, in flight: it lands, or comes back."""
    return (
        f'<path d="M6 36 L58 10 L42 54 L31 40 Z" fill="{PAPER}" {_o(outline)}/>'
        f'<path d="M58 10 L31 40 L28 52 L36 46 Z" fill="{GLASS}" {_o(outline)}/>'
    )


def plane_landed(outline):
    """The paper plane landed: the green check only when what it took arrived."""
    return plane(outline) + (
        f'<rect x="12" y="40" width="10" height="10" rx="2.3" fill="{LEAF}" {_o(outline, 1.6)}/>'
        f'<path d="M14.4 45 L16.5 47.1 L20 43.2" stroke="{PAPER}" stroke-width="1.6" '
        'stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
    )


def binder(outline):
    """The binder he files a page into, what he saved: its spine with the label and the
    ring, its board behind, the sheets showing above."""
    return (
        f'<path d="M28 8 L51 2 L51 12 L28 18 Z" fill="{PAPER}" {_o(outline)}/>'
        f'<path d="M32 9.5 L47 5.5" stroke="{LINES}" stroke-width="2" stroke-linecap="round"/>'
        f'<path d="M25 12 L54 7 L54 55 L25 60 Z" fill="{INDIGO_DARK}" {_o(outline)}/>'
        f'<rect x="10" y="10" width="17" height="51" rx="2.5" fill="{INDIGO}" {_o(outline)}/>'
        f'<rect x="13" y="15" width="11" height="18" rx="1.2" fill="{PAPER}" {_o(outline, 2)}/>'
        f'<path d="M15.5 20 H21.5 M15.5 24 H21.5 M15.5 28 H19.5" stroke="{LINES}" '
        'stroke-width="1.6" stroke-linecap="round"/>'
        f'<circle cx="18.5" cy="48" r="4.5" fill="{GLASS}" {_o(outline, 2)}/>'
        f'<circle cx="18.5" cy="48" r="1.8" fill="{INDIGO_DARK}"/>'
    )


def scroll(outline):
    """The long log's scroll."""
    return (
        f'<rect x="13" y="12" width="38" height="40" fill="{PAPER}" {_o(outline)}/>'
        f'<path d="M19 20 H45 M19 26 H41 M19 32 H45 M19 38 H37 M19 44 H43" stroke="{LINES}" '
        'stroke-width="2" stroke-linecap="round"/>'
        f'<rect x="8" y="6" width="48" height="9" rx="4.5" fill="{GLASS}" {_o(outline)}/>'
        f'<rect x="8" y="49" width="48" height="9" rx="4.5" fill="{GLASS}" {_o(outline)}/>'
        f'<circle cx="12.5" cy="10.5" r="2" fill="{INDIGO}"/>'
        f'<circle cx="12.5" cy="53.5" r="2" fill="{INDIGO}"/>'
    )


def glasses(outline, dark=False):
    """The reviewer's glasses, with the red pen's pose; on a dark ground their rims alone."""
    lens = "none" if dark else GLASS
    shine = (
        ""
        if dark
        else f'<path d="M14 29 L18 25 M38 29 L42 25" stroke="{PAPER}" stroke-width="2" '
        'stroke-linecap="round"/>'
    )
    return (
        f'<path d="M10 30 L3 24 M54 30 L61 24" fill="none" {_o(outline)}/>'
        f'<circle cx="20" cy="34" r="11" fill="{lens}" {_o(outline)}/>'
        f'<circle cx="44" cy="34" r="11" fill="{lens}" {_o(outline)}/>'
        f'<path d="M31 33 Q32 29 33 33" fill="none" {_o(outline)}/>' + shine
    )


def watch(outline):
    """The watch he looks at while the CI runs."""
    return (
        f'<rect x="24" y="3" width="16" height="58" rx="4" fill="{INDIGO}" {_o(outline)}/>'
        f'<circle cx="32" cy="32" r="15" fill="{PAPER}" {_o(outline)}/>'
        f'<path d="M32 19.5 V22.5 M44.5 32 H41.5 M32 44.5 V41.5 M19.5 32 H22.5" '
        f'stroke="{LINES}" stroke-width="2" stroke-linecap="round"/>'
        f'<path d="M32 32 V24 M32 32 L38 35" fill="none" {_o(outline)}/>'
        f'<circle cx="32" cy="32" r="2" fill="{LEAF}"/>'
    )


# each prop, and the poses it goes with in the chat (the founder's answer of 2026-12-06)
PROPS = {
    "plane": (plane, ("plane",)),
    "plane-landed": (plane_landed, ("plane",)),
    "binder": (binder, ("desk", "clipboard")),
    "scroll": (scroll, ("investigating", "newspaper")),
    "glasses": (glasses, ("redpen",)),
    "watch": (watch, ("waiting", "hourglass")),
}


def svg(name, dark=False):
    draw, _ = PROPS[name]
    outline = DARK_OUTLINE if dark else LIGHT_OUTLINE
    body = draw(outline, dark=True) if dark and draw is glasses else draw(outline)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{body}</svg>'


def preview():
    """A page that shows each prop beside the poses it goes with, on a light and a dark
    ground, for the brand's owner to approve before a page uses them."""
    rows = []
    for name, (_, poses) in PROPS.items():
        shown = "".join(
            f'<figure><img src="../fistronek-{pose}.svg" alt="" width="120">'
            f"<figcaption>{pose}</figcaption></figure>"
            for pose in poses
        )
        rows.append(
            f'<section><h2>{name}</h2><div class="row"><figure class="light">'
            f'<img src="{name}.svg" alt="" width="96"><figcaption>{name}.svg</figcaption></figure>'
            f'<figure class="dark"><img src="{name}-on-dark.svg" alt="" width="96">'
            f"<figcaption>{name}-on-dark.svg</figcaption></figure>{shown}</div></section>"
        )
    style = (
        "body{font-family:'IBM Plex Sans',sans-serif;color:#1b2033;margin:2rem;max-width:60rem}"
        ".row{display:flex;gap:1.5rem;align-items:flex-end;flex-wrap:wrap}"
        "figure{margin:0;text-align:center}figcaption{font-size:.8rem;color:#5b6178}"
        ".light,.dark{padding:.75rem;border-radius:8px}.light{background:#f6f7fb}"
        ".dark{background:#151a2e}.dark figcaption{color:#c3cae0}"
        "h2{font-size:1.1rem;margin:1.5rem 0 .5rem}"
    )
    return (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        "<title>Fištrónek's props</title>"
        f"<style>{style}</style></head><body><h1>Fištrónek's props</h1>"
        "<p>Each prop on a light and a dark ground, beside the poses it goes with in the "
        "chat's short animations. Still: the page that uses one moves it.</p>"
        + "".join(rows)
        + "</body></html>"
    )
