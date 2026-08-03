# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Syncover" — a research/exhibition web app (TAU project) that renders ~3,500 music album covers as one giant CSS grid. Hovering an album highlights its visually-similar neighbors; clicking opens a full-screen detail overlay with the cover's extracted colors, visual traits, a generated graphic vector, and YouTube audio playback. Responsive down to phones. Live at **https://syncover.co**.

## Commands

```bash
npm start        # dev server on :3000 (react-app-rewired)
npm run build    # production build → build/
npm test         # jest via react-scripts, watch mode
CI=true npx react-scripts test --testPathPattern graphicOverviewGeometry   # one suite, no watch
```

`src/utils/ui/graphicOverviewGeometry.test.ts` is currently the only test file. There is no lint script; ESLint config lives in `package.json` (react-app + airbnb-base + @typescript-eslint + prettier) and runs via CRA during `npm start`. Formatting is `.prettierrc`: **tabs, width 4**, single quotes, trailing commas, 80 columns. The repo builds with warnings (unused imports, `no-explicit-any`) — that is the pre-existing baseline, not something you introduced.

`react-app-rewired` + `config-overrides.js` exists solely to alias `react/jsx-runtime.js` → `react/jsx-runtime` (a react 18 / styled-components resolution fix). Don't add build config there unless necessary.

The build script `CI=false &&react-app-rewired build` looks wrong but works: `CI` is already exported in CI environments, so reassigning it updates the exported value and the child process does see `CI=false`. Without that, CRA's warnings-as-errors would fail every hosted build.

## Workflow

**Never commit to `main`.** `main` auto-deploys to https://syncover.co, so anything landing there is live immediately.

Branch, then open a PR:

```bash
git checkout -b <short-topic-name>
# ... work, commit ...
git push -u origin <short-topic-name>
gh pr create --base main
```

Leave the merge to the repo owner. If you find yourself already on `main` with uncommitted work, move it to a branch before committing rather than pushing.

## Deploy

Cloudflare Workers static assets, project `syncover`, serving `syncover.co`. The dashboard build runs `npm run build` then `npx wrangler deploy`; `wrangler.toml` declares an assets-only Worker (no server code) pointing at `build/`, with `not_found_handling = "single-page-application"`.

Two traps if you touch this:

- **Don't add a `public/_redirects`.** Workers rejects the usual SPA rule `/* /index.html 200` as an infinite loop, because it already strips `.html`/`/index` before matching. `not_found_handling` covers it. (Cloudflare *Pages* accepts that rule — Workers does not.)
- Without `wrangler.toml` in the clone, `wrangler` runs an interactive setup wizard, scaffolds its own config and builds a second time.

The old Firebase Hosting workflows were deleted; `firebase.json` still lingers and is misconfigured (`"public": "public"` while CRA outputs to `build/`), so don't resurrect it as-is.

## Data flow

All data is static and bundled — there is no backend.

1. `src/assets/db_dump_ns.json` (8 MB, 3,567 entries keyed by album UUID) is loaded via **dynamic `import()`** in `utils/data/albumDataLoader.ts` so it lands in a lazy chunk, not the main bundle. It is ~1.4 MB brotli over the wire and dominates first paint.
2. `adaptAlbum()` maps the raw snake_case ML output (`RawAlbumData` in `common/dataTypes.ts`) to the camelCase `Album` domain type. Conventions that matter: `ns` is the *nearest-neighbors* list that becomes `similarAlbums`; the 0/1 trait columns (`drawing`, `photography`, `musical`, `geometric`, `fashion`, `urban`) become `is*` booleans; `pesrons` and `text_blocks` become `personQuads` / `textQuads`. Raw JSON keys contain known typos (`pesrons`) — preserve them when reading, they match the data file.
3. Covers come from Spotify's CDN (`i.scdn.co`); small and large share one image id, differing only in the size prefix. `AlbumData.image` is **the CDN url itself** — tiles render it with `loading="lazy"`, so the browser fetches only what is scrolled to. This used to be a boot-time pass that pulled all 3,567 thumbnails into blob object URLs before the grid could paint; that made first load slow on desktop and impossible on a phone. `utils/data/albumImageFetcher.ts` now only holds the single-image `fetchImage` used for high-res hot-swaps. **Don't reintroduce a bulk prefetch** — `GridLoader` waits on the dataset alone.
4. `buildAlbumDataMapping()` maps albums into `Record<AlbumId, AlbumData>`, dropping `similarAlbums` ids that aren't in the loaded set (important when `ALBUMS_AMOUNT` in `App.tsx` truncates the dataset).
5. `hooks/useAlbumsData.tsx` orchestrates 1–4 and is the single entry point; `App.tsx` passes the resulting record down.

Higher-resolution covers are hot-swapped in later (`useHighResImage`, and the focus effect inside `AlbumItem`) — `thumbnails.small` is the grid image, `thumbnails.large` the detail image.

### Detection quads

`personQuads` and `textQuads` are **8 floats each = four corner points, normalised 0..1** against the cover — corner polygons, not `x/y/w/h`. That's why the shapes are rotated. They are deliberately **not clamped**: text blocks range from −0.36 to 1.17 and are meant to bleed past the frame. `faces` exists in the raw data but nothing renders it.

## Architecture

`AlbumsGrid.tsx` is the de-facto controller — nearly all interaction state lives there:

- **`focusedAlbum`** (`useFocusAlbum`) — hover state. Focus is deliberately disabled for the first 1500 ms after mount so the entry animation isn't interrupted. `handleFocusAlbum` is the hover path and is suppressed while zoomed out; `forceFocusAlbum` is the tap/shuffle path and isn't, since on touch tapping a neighbor is the only way to move the focus.
- **`selectedAlbum` + `selectedPosition`** — click state. The clicked tile's `getBoundingClientRect()` is captured and threaded into `SelectedAlbum` → `AlbumImage`, which animates the cover from its grid position to a fixed target. Losing that position breaks the open animation.
- **`isZoomedOut`** — "explore neighbors" mode: the whole `GridWrapper` scales to 0.55 while the focused album and its neighbors scale up, so similar covers visually converge. `Escape` exits.

The grid is a single flat `display: grid` with `auto-fill` (no row/column model), containing one `MemoizedAlbumItem` per album sorted by `releaseYear`. Highlighting is done entirely in CSS: `utils/ui/albumFocusHandler.ts` computes `{isFocused, isRelated}` per album, `useFocusClass` reduces that to one of three class names — `none` / `focus` / `related` — and `AlbumItem.styles.tsx` owns the transforms for each. **Add visual states as a class + styled-components rule, not as inline style or extra React state**; with 3,500 mounted tiles, memoization and CSS-only transitions are what keep it usable.

Audio is a single hidden YouTube iframe: `YoutubePlayerContextProvider` renders `<YouTube>` inside an `opacity: 0` wrapper and exposes `{isPlaying, videoId, setVideoId, toggleVideoPlay}` via `YoutubePlayerContext`. Any component that wants sound sets a video id through the context rather than rendering its own player. Spacebar toggles playback (handled in `SelectedAlbum`).

Overlays are plain conditional renders on top of the grid, all sharing `SelectedAlbum.styles`' `OverlayWrapper`/`OverlayBackground`: `OpenPage` (intro, shown first), `SelectedAlbum` (detail view), and `MobilePage` — now only a last-resort block for viewports under 320 px wide or 380 px tall (`UNSUPPORTED_QUERY`).

## Responsive

**`src/common/breakpoints.ts` is the single source of truth.** Widths, the `media.*` prefixes for styled-components, `QUERIES` for `useMediaQuery`, and the per-breakpoint `TILE_SIZE` all live there — don't reintroduce bare pixel literals in a styles file. `media.belowWide` is the pre-existing `max-width: 1799px` tier that eight styles files used to spell out by hand.

Four things about this that are easy to get wrong:

- **Tap-vs-hover keys off `(hover: none)`, never off width** (`media.touch` / `useIsTouch`). A touchscreen laptop should keep hover; a narrow desktop window should too.
- **Touch needs two taps to open an album.** Hover is what normally focuses a tile, so on touch the first tap focuses it and zooms out to its neighbors, and a second tap on the *same* tile opens it. `AlbumsGrid` tracks that with a `lastTappedAlbumId` ref rather than `focusedAlbum`, because mobile browsers also fire a synthetic `mouseenter` on tap. Related: bind tile handlers to `AlbumItemContainer` **only** — binding them to the inner `<img>` as well fires every tap twice and silently collapses the gesture.
- **Nothing may assume a fixed cover position.** `AlbumImage` renders an invisible flow slot, measures it, and animates the cover to that rect; the target used to be hardcoded offsets that overflowed below ~1500 px. On touch it skips the fly-in entirely and renders in flow.
- **The vertical axis matters.** `media.shortViewport` (≤920 px tall) exists because a 1280×800 laptop had no room for the similar-albums row. `GraphicOverview.styles`' `VERTICAL_BUDGET` is what the graphic subtracts before sizing itself; if you add anything to the details column, that number is what has to change.

Two traps that cost real debugging time:

- The hidden YouTube iframe defaults to **640×390**. Left at that size it is wider than a phone, so the browser widens the layout viewport to fit it and scales the whole page down — every mobile layout arrives pre-shrunk. `YoutubePlayerWrapper` collapses to 0×0 with `overflow: hidden` (hiding the iframe outright can stop playback).
- Entering the zoomed-out view scales `GridWrapper` about `transform-origin: left`, which displaces the focused tile in proportion to the grid's height. On a tall mobile grid that is thousands of pixels, i.e. a blank screen. The focused tile calls `scrollIntoView` on itself once the transition settles (`GRID_ZOOM_DURATION_MS`) — that replaced a fixed `window.scrollTo(0, 300)` and also fixes the shuffle button, which focuses an album that was never on screen.

iOS blocks autoplay outside a user gesture, so the autoplay-on-select effect is skipped under `useIsTouch` and the play button is the only way to start audio there.

### The graphic vector (`AlbumGraphic`)

Drawn client-side as inline SVG from data already in memory — no image requests. These used to be PNGs fetched per album from `hatechnolog.com`, which now 404s; that host is gone and must not come back.

`utils/ui/graphicOverviewGeometry.ts` owns the pure geometry, `components/AlbumGraphic/` the rendering. Painted back to front: a `#333333` cover square, person quads filled with **palette rank 1**, the wave texture clipped to them, text quads filled with **palette rank 0** plus a tick pattern, and finally the trait mark — the album's detected styles joined across the surrounding hexagon (one style → a point, two → a line, three or more → a closed polygon).

Three things that will bite you:

- **The canvas is 609×444, the Characteristics label container — not the cover square.** The hexagon vertices must sit under the existing CSS labels, and the trait mark is drawn *outside* the frame, so a tighter canvas clips it.
- **`src/assets/personWaves.png` is one fixed texture shared by every album**, extracted from the original renders (two different albums' originals overlap 95% pixel-for-pixel). It is not generated per album and must not be re-derived procedurally.
- Thumbnails pass `fit="cover"`, which crops the viewBox to the cover square so it fills the tile; the trait mark then falls outside the viewBox and survives only because the styled element sets `overflow: visible`.

## Conventions

- One directory per component: `Foo/Foo.tsx` + `Foo.styles.tsx` + `Foo.types.tsx` (props interfaces named `IFooProps`). Styling is styled-components only; there is no CSS-modules or utility-class layer.
- `utils/data/*` = raw-data adaptation and fetching; `utils/ui/*` = presentation-derived logic. Hooks in `src/hooks` are cross-component; hooks used by one component sit next to it (e.g. `AlbumItem/useFocusClass.tsx`).
- `common/dataTypes.ts` holds domain types, `common/uiTypes.ts` holds view types. `common/consts.ts` also holds `bestAlbumsNeighbors` — a hand-picked list of album ids used by the shuffle buttons, since random albums often have weak neighbor sets.
- **`AlbumColor` has both `priority` and `weight`.** `adaptAlbumColors` sorts on `albumColor[4]`, which does not exist — the raw arrays are `[r,g,b,weight]` — so that sort is a no-op and the detail-panel colour strip renders in reversed JSON order. `weight` (index 3) is the real dominance figure; rank colours with `sortColorsByWeight`, and don't "fix" the strip unless you mean to change its order.
- TS is `strict`, but the codebase leans on `any` for DOM refs and keyboard events.
- `useIsVisible` starts `false` and only ever flips to `true`, so tiles mount as they are scrolled to and then stay mounted. It shares **one** `IntersectionObserver` via `utils/ui/visibilityObserver.ts` — an observer per tile is itself the cost you were avoiding at 3,567 tiles, which is the trap the first attempt at this fell into.
- Known console error, pre-existing and unfixed: `Cannot read properties of null (reading 'src')` on album open.
