# Graphic Overview Renderer — Design

**Date:** 2026-08-01
**Status:** implemented

## Problem

The per-album "graphic vector" image is fetched from an external host:

```
https://hatechnolog.com/static/syncover/images/{album.id}.png
```

Every one of those URLs now returns **404**. The host itself answers (`/` → 200), so the
images were removed or moved. Two places consume the URL:

- `GraphicOverview.tsx:19` — the detail panel's centre graphic
- `SimilarAlbum.tsx:37` — the graphic shown when the hexagon toggle is on

Result: a broken-image glyph inside the trait hexagon on every album, and ten more in the
similar-albums row when toggled. The originals were produced in Processing; that sketch is
not available.

## Key finding

The artwork is **fully derivable from `src/assets/db_dump_ns.json`**, which the app already
loads. Nothing needs to be recovered from the dead host.

The project's own documentation slide states the encoding:

> "Patterned rectangles that represent the typography and people on the cover. Rectangles
> with lines represent typography, waves represent people. The design style categories are
> organized in a hexagon around the square. The album's detected styles are marked with a
> stretched line that connects them. Everything is colored with the dominant colors in the
> image."

### Data available per album

| Field | Coverage | Format |
|---|---|---|
| `pesrons` | 1,763 albums / 3,570 quads | 8 floats = 4 corner points, normalised 0–1 |
| `faces` | 1,292 albums / 2,787 quads | same |
| `text_blocks` | 3,363 albums / 12,869 quads | same; range **−0.36 … 1.17** (bleeds outside the frame) |
| `colors` | all 3,567 | 9–10 × `[r, g, b, weight]` |
| traits | all | `drawing`, `photography`, `musical`, `geometric`, `fashion`, `urban` — each 0/1 |

Quads are **4-corner polygons, not `x/y/w/h`** — which is why shapes in the reference
renders are rotated. They must be drawn as polygons, at their own coordinates, never
stretched or axis-aligned.

### Verification performed against the reference sheets

- **Rihanna – *Talk That Talk***: person quad `x[0.037–0.984] y[0.069–0.956]`. The reference
  frame shows a `#333` margin on all four sides, thickest at top — matching 3.7% / 1.6% /
  6.9% / 4.4%. Its two visible text marks match `text_blocks[0]` and a later rotated block.
- **Aerosmith – *Rock in a Hard Place***: `pesrons` empty → bare frame in the reference.
  Its two `text_blocks` (`x[0.355–0.603] y[0.167–0.216]`, `x[0.255–0.702] y[0.264–0.327]`)
  match the short-bar-above-wider-bar-below layout exactly.
- **Trait line**: `drawing`+`urban` (Aerosmith, Elbow) → top-left↔bottom-right diagonal;
  `photography`+`fashion` (Rihanna, Gabriella Cilmi, Nadine) → top-right↔bottom-left;
  single `geometric` (Jamie xx, Squarepusher, Pet Shop Boys) → dot at the Geometric vertex;
  single `urban` (Modest Mouse) → dot at the Urban vertex. All nine agree.
- **Colour roles**: measured fills matched album palettes exactly — Gabriella Cilmi person
  `(240,223,191)` w=0.151 (rank 1) / text `(219,199,163)` w=0.345 (rank 0); Rihanna person
  rank 1 / text rank 0; Elbow (no person) text rank 0.

## Rules

Palette is sorted by weight (`colors[i][3]`) **descending**; `rank 0` = most dominant.

Painted back to front:

1. **Frame** — `#333333` square, centred in the hexagon. Defines the 0–1 space for all quads.
2. **Person quads** — every `pesrons` polygon at its exact coordinates, filled with
   **palette rank 1**, overlaid with the concentric-arc ("waves") texture. `pesrons: null`
   (1,804 albums) → no person shape at all; the bare frame is correct output.
3. **Text quads** — every `text_blocks` polygon, filled with **palette rank 0**, overlaid
   with the vertical-tick texture. **Not clipped** — coordinates outside 0–1 must bleed past
   the frame edge, as in the references.
4. **Trait line** — `#ffffff` hairline connecting the active-trait hexagon vertices, with a
   white dot at each active vertex. 1 trait → point, 2 → line, 3+ → closed polygon. Drawn on
   top and **not clipped**; it extends beyond the frame.
5. **`faces` are not drawn.** They sit inside the person area and appear nowhere
   distinctly in the references.

Frame and line colours are constants (`#333333`, `#ffffff`), per the exhibition sheets. The
documentation slide shows an earlier palette-derived variant (light frame, coloured line);
that variant is explicitly **not** implemented — it would glow against the app's dark
overlay.

### Hexagon vertices

Six vertices ordered Drawing ↖, Photography ↗, Geometric →, Urban ↘, Fashion ↙, Musical ←,
positioned to sit under the existing labels in `Characteristics.styles.tsx` (container
609×444, image area 397×378). Vertex coordinates live in the geometry module and are
confirmed by screenshot against the rendered labels — the labels themselves are not moved.

## Approach

Render **live as inline SVG**, not as pre-baked PNG files.

The album data is already in memory when the detail panel opens, so the drawing needs no
network at all. This removes the external dependency permanently, drops 11 image requests
per detail view, and keeps zero generated assets in the repo. The alternative — a Node
script emitting 3,567 PNGs into `public/` — needs the same drawing code plus a batch step, a
regeneration cycle on every visual tweak, and interacts with the pre-existing
`firebase.json` (`"public": "public"`) vs CRA (`build/`) mismatch.

### Textures

The **wave texture is a single fixed layer**, not generated per album. Two different albums'
original renders overlap **95% pixel-for-pixel**, so the Processing sketch stamped one
texture into every person shape. Procedurally re-deriving it is therefore both unnecessary
and unable to match.

It is instead extracted once from the shipped example renders and committed as
`src/assets/personWaves.png` (368×367, white on transparent):

- ridges lifted from `exampleGraphicOveview2.png` by colour — its text block is darker than
  the fill so it does not contaminate the mask, and its trait line is pure white while the
  ridges are tinted, so saturation separates them
- ridges occluded by that text block patched from `exampleGraphicOveview.png`, whose own
  occlusions fall elsewhere
- cropped to the cover square, measured at `(97,77)–(465,444)`, so it maps 1:1 onto the frame

At render time it is one `<image>` clipped to the album's `pesrons` quads.

The typography texture stays a generated SVG `<pattern>` (tick grid), mirroring the
`textTexture.png` legend swatch.

## Components

**New — `src/utils/ui/graphicOverviewGeometry.ts`** (pure, no React)

- `sortPaletteByWeight(colors)` → `AlbumColor[]`, rank 0 first
- `quadToPoints(box: number[], frameSize: number)` → SVG `points` string
- `HEXAGON_VERTICES` → `Record<TraitName, {x, y}>`
- `activeTraitVertices(album)` → ordered vertex list for the trait line

**Changed — `GraphicOverview.tsx`** — the `<img>` becomes an inline `<svg>`: pattern defs,
frame rect, person polygons, text polygons, trait line. `Characteristics` renders unchanged
on top.

**Changed — `SimilarAlbum.tsx`** — `SimilarAlbumGraphic` renders the same component instead
of the dead URL, so the hexagon toggle stops fetching ten 404s.

**Removed** — both `hatechnolog.com` template strings. `useGraphicOverviewImage.tsx` becomes
dead (no other callers) and is deleted.

Note: the existing `adaptAlbumColors` sorts on `albumColor[4]`, which does not exist — the
arrays are `[r,g,b,weight]`, so today's sort is a no-op and the colour strip shows reversed
JSON order. The renderer sorts on index 3 itself. Fixing the colour strip is **out of
scope** — it would change the existing swatch order in the detail panel.

## Testing

One assert-based self-check on the geometry module (no framework, matching the repo, which
has no test files): Aerosmith → `drawing`+`urban` → exactly 2 vertices; a single-trait album
→ 1 vertex; `quadToPoints` on a known quad → expected coordinate string.

Visual verification drives the running app in headless Chromium and screenshots Rihanna,
Aerosmith, Gabriella Cilmi and Jamie xx — one album per case: person+text, text-only,
many-text, empty — comparing against the reference sheets.

## Implementation steps

1. Write `graphicOverviewGeometry.ts` with its self-check; run it.
2. Replace the `<img>` in `GraphicOverview.tsx` with the SVG; verify alignment of frame and
   hexagon against the CSS labels by screenshot.
3. Point `SimilarAlbum.tsx` at the same component.
4. Delete the two `hatechnolog.com` strings and `useGraphicOverviewImage.tsx`.
5. Screenshot the four verification albums and compare to the references.

## Out of scope

- The `adaptAlbumColors` priority-index bug and the colour-strip order
- The missing React `key` in `SimilarAlbums.tsx`
- The `Cannot read properties of null (reading 'src')` page error
- Restoring or rehosting the original PNGs
