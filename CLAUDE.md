# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Syncover" — a research/exhibition web app (TAU project) that renders ~3,500 music album covers as one giant CSS grid. Hovering an album highlights its visually-similar neighbors; clicking opens a full-screen detail overlay with the cover's extracted colors, visual traits, a graphic-overview vector, and YouTube audio playback. Desktop only.

## Commands

```bash
npm start        # dev server on :3000 (react-app-rewired)
npm run build    # production build → build/
npm test         # react-scripts test — no test files exist in the repo
```

There is no lint script. ESLint config lives in `package.json` (`eslintConfig`: react-app + airbnb-base + @typescript-eslint + prettier) and runs via CRA during `npm start`. Formatting is `.prettierrc`: **tabs, width 4**, single quotes, trailing commas, 80 columns.

`react-app-rewired` + `config-overrides.js` exists solely to alias `react/jsx-runtime.js` → `react/jsx-runtime` (a react 18 / styled-components resolution fix). Don't add build config there unless necessary.

Deploy: GitHub Actions pushes to Firebase Hosting (project `grid-research-54fab`) on merge to `main`, plus preview channels on PRs. **This deploy is broken**: `firebase.json` sets `"public": "public"` while CRA outputs to `build/`, so `grid-research-54fab.web.app` serves the raw CRA template with unprocessed `%PUBLIC_URL%` placeholders and no bundle. Fix the path before relying on it.

The build script `CI=false &&react-app-rewired build` looks wrong but works: `CI` is already exported in CI environments, so reassigning it updates the exported value and the child process does see `CI=false`.

## Data flow

All data is static and bundled — there is no backend.

1. `src/assets/db_dump_ns.json` (8 MB, 3,567 entries keyed by album UUID) is loaded via **dynamic `import()`** in `utils/data/albumDataLoader.ts` so it lands in a lazy chunk, not the main bundle.
2. `adaptAlbum()` maps the raw snake_case ML output (`RawAlbumData` in `common/dataTypes.ts`) to the camelCase `Album` domain type. Two conventions matter here: the `ns` field is the *nearest-neighbors* list that becomes `similarAlbums`, and the 0/1 trait columns (`drawing`, `photography`, `musical`, `geometric`, `fashion`, `urban`) become `is*` booleans. Raw JSON keys contain known typos (`pesrons`) — preserve them when reading, they match the data file.
3. `utils/data/albumImageFetcher.ts` fetches **every** small thumbnail on boot through `pLimit(50)` and converts each to a blob object URL. This is why first load is slow and why `GridLoader` exists.
4. `buildAlbumDataMapping()` joins albums + images into `Record<AlbumId, AlbumData>`, dropping `similarAlbums` ids that aren't in the loaded set (important when `ALBUMS_AMOUNT` in `App.tsx` truncates the dataset).
5. `hooks/useAlbumsData.tsx` orchestrates 1–4 and is the single entry point; `App.tsx` passes the resulting record down.

Higher-resolution covers are hot-swapped in later (`useHighResImage`, and the focus effect inside `AlbumItem`) — `thumbnails.small` is the grid image, `thumbnails.large` the detail image. The per-album "graphic overview" PNG is fetched from an external host by id: `https://hatechnolog.com/static/syncover/images/{album.id}.png`.

## Architecture

`AlbumsGrid.tsx` is the de-facto controller — nearly all interaction state lives there:

- **`focusedAlbum`** (`useFocusAlbum`) — hover state. Focus is deliberately disabled for the first 1500 ms after mount so the entry animation isn't interrupted.
- **`selectedAlbum` + `selectedPosition`** — click state. The clicked tile's `getBoundingClientRect()` is captured and threaded into `SelectedAlbum` → `AlbumImage`, which animates the cover from its grid position to a fixed target. Losing that position breaks the open animation.
- **`isZoomedOut`** — "explore neighbors" mode: the whole `GridWrapper` scales to 0.55 while the focused album and its neighbors scale up, so similar covers visually converge. `Escape` exits.

The grid is a single flat `display: grid` with `auto-fill` (no row/column model), containing one `MemoizedAlbumItem` per album sorted by `releaseYear`. Highlighting is done entirely in CSS: `utils/ui/albumFocusHandler.ts` computes `{isFocused, isRelated}` per album, `useFocusClass` reduces that to one of three class names — `none` / `focus` / `related` — and `AlbumItem.styles.tsx` owns the transforms for each. **Add visual states as a class + styled-components rule, not as inline style or extra React state**; with 3,500 mounted tiles, memoization and CSS-only transitions are what keep it usable.

Audio is a single hidden YouTube iframe: `YoutubePlayerContextProvider` renders `<YouTube>` inside an `opacity: 0` wrapper and exposes `{isPlaying, videoId, setVideoId, toggleVideoPlay}` via `YoutubePlayerContext`. Any component that wants sound sets a video id through the context rather than rendering its own player. Spacebar toggles playback (handled in `SelectedAlbum`).

Overlays are plain conditional renders on top of the grid, all sharing `SelectedAlbum.styles`' `OverlayWrapper`/`OverlayBackground`: `OpenPage` (intro, shown first), `SelectedAlbum` (detail view), and `MobilePage` — `App.tsx` short-circuits to the mobile block-page below 760 px, so mobile layouts are intentionally unimplemented.

## Conventions

- One directory per component: `Foo/Foo.tsx` + `Foo.styles.tsx` + `Foo.types.tsx` (props interfaces named `IFooProps`). Styling is styled-components only; there is no CSS-modules or utility-class layer.
- `utils/data/*` = raw-data adaptation and fetching; `utils/ui/*` = presentation-derived logic. Hooks in `src/hooks` are cross-component; hooks used by one component sit next to it (e.g. `AlbumItem/useFocusClass.tsx`).
- `common/dataTypes.ts` holds domain types, `common/uiTypes.ts` holds view types. `common/consts.ts` also holds `bestAlbumsNeighbors` — a hand-picked list of album ids used by the shuffle buttons, since random albums often have weak neighbor sets.
- TS is `strict`, but the codebase leans on `any` for DOM refs and keyboard events. `useIsVisible` is currently a stub that always returns `true` (its IntersectionObserver body is commented out) — virtualization was tried and abandoned.
