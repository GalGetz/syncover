# Syncover

**An interactive exploration of 3,567 music album covers, from 1956 to the present.**

Every cover is analysed for its dominant colours, its typography and people, and its design style. Hover one and its visually similar neighbours light up across the grid; open one and you see the machine's reading of it.

### → [syncover.co](https://syncover.co)

![The Syncover grid](docs/images/grid.jpg)

A final project for the Department of Visual Communication, Tel Aviv University. The accompanying essay lives at [syncover.webflow.io](https://syncover.webflow.io/).

---

## What you're looking at

The nostalgic listener longs for the record store, where the first encounter with an album happens through its cover art. Syncover offers a different way in: an algorithm reads each cover's design features, and those features become the connections between albums — not genre, not artist, not year.

Clicking a cover opens its reading: extracted colour palette, detected design traits, the track playing from YouTube, and the **graphic vector** — an abstraction of the cover's composition.

![Album detail view](docs/images/detail.jpg)

## The graphic vector

![How the graphic vector is composed](docs/images/graphic-vector.png)

Each cover is reduced to a diagram built entirely from the analysis:

- the **square** is the cover; shapes inside mark what was detected, and where
- **wave-filled shapes** are people, **line-filled rectangles** are typography — drawn as the detector's four-corner polygons, so they sit at the angle they were found and can spill past the frame
- **colours** are the cover's two most dominant
- around it, six design-style categories sit at the points of a hexagon — **Drawing, Photography, Musical, Geometric, Fashion, Urban** — and the album's detected styles are joined by a stretched line. One style collapses to a point, two make a line, three or more a polygon

Toggling the hexagon button in the detail view redraws the similar albums as their vectors, so you compare compositions rather than artwork.

![Similar albums as graphic vectors](docs/images/similar.jpg)

## Running it locally

```bash
npm install
npm start        # http://localhost:3000
```

```bash
npm run build    # production build → build/
npm test         # jest via react-scripts
```

Works on desktop, laptop and phone. On a touch screen the first tap on a cover pulls its similar albums in around it, and a second tap on the same cover opens it. Below 320 px wide it gives up and asks for a bigger screen.

Covers load lazily as you scroll, so the grid appears in well under a second and only fetches the tiles you actually reach.

Built with Create React App, TypeScript and styled-components. See [CLAUDE.md](CLAUDE.md) for the architecture in detail.

## Deployment

`main` is deployed automatically — **anything merged to `main` is live on [syncover.co](https://syncover.co) within a couple of minutes.** Work on a branch and open a PR.

Hosting is **Cloudflare Workers static assets**: the build runs `npm run build`, then `npx wrangler deploy` uploads `build/`. [`wrangler.toml`](wrangler.toml) declares an assets-only Worker — no server code — with `not_found_handling = "single-page-application"` so any path resolves to the app.

Two things that will trip you up:

- **Don't add `public/_redirects`.** The usual SPA rule `/* /index.html 200` is rejected by Workers as an infinite loop; it already strips `.html`/`/index` before matching. Cloudflare *Pages* accepts that rule, Workers doesn't.
- `firebase.json` is a leftover from the old hosting and is misconfigured (`"public": "public"` while the build outputs to `build/`). Ignore it; don't resurrect it.

## What lives outside this repo

Most of what makes this work isn't in the code. If you inherit this project, this is the part to read.

### Infrastructure

| | |
|---|---|
| Hosting | Cloudflare Workers, project `syncover`. The build and deploy commands, and which branch deploys, are configured in the Cloudflare dashboard — not in this repo. |
| Domain | `syncover.co` is **registered at GoDaddy**, but its DNS is **hosted at Cloudflare** (nameservers `irma.ns.cloudflare.com` / `noel.ns.cloudflare.com`). Change records in Cloudflare, not GoDaddy. Renewals are still paid at GoDaddy. |
| Custom domain | Attached under Workers & Pages → syncover → Domains. Cloudflare manages both the DNS record and the TLS certificate. |
| `www` | Not configured — only the apex resolves. |

### External services the running app depends on

- **Spotify's CDN (`i.scdn.co`)** serves every album cover. The URLs are baked into the dataset; nothing is self-hosted. If Spotify rotates or removes an image, that tile goes blank, and only regenerating the dataset fixes it.
- **YouTube** provides audio, through a hidden iframe driven by the `youtube_link` on each record. Dead or region-locked videos simply won't play.
- **Google Fonts** serves Montserrat, loaded in `public/index.html`. The Gotham files in `src/fonts/` are bundled.

### Things that no longer exist

- The **graphic vector PNGs** were once fetched per album from `hatechnolog.com`. Every one of those URLs now 404s. They are regenerated in the browser as SVG instead — see `src/components/AlbumGraphic/`. Don't reintroduce that dependency.
- The **Processing sketch** that originally drew those PNGs is lost. The current renderer was reverse-engineered from the surviving example images, which is also where `src/assets/personWaves.png` came from — one shared wave texture, identical for every album.
- The project previously lived at `galzo/grid-research` and deployed to a Firebase project (`grid-research-54fab`) whose config was broken and served an unbuilt page.

### The dataset

`src/assets/db_dump_ns.json` (8 MB, 3,567 albums) is the single source of truth, and **the pipeline that produced it is not in this repo**. It was assembled from:

- [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_Database/Download) — album, artist, track and release metadata
- [Spotify API](https://developer.spotify.com/documentation/web-api/) — cover artwork
- Google Vision API — style categories plus face, person and text detection, mapped down to the six traits
- a nearest-neighbours pass over the extracted features — the `ns` field on each record

Nothing in the repository can regenerate or extend this file. Treat it as an artifact.

## Credits

A final project for the Department of Visual Communication, Tel Aviv University.
Graphic vectors originally generated with [Processing](https://processing.org/).
Album data from [MusicBrainz](https://musicbrainz.org/) and the [Spotify API](https://developer.spotify.com/documentation/web-api/).
