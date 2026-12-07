# Picxel

A privacy-first, **100% in-browser** background remover. Drop in an image, get a clean transparent PNG, download it. The image is never uploaded.

![Picxel — remove image backgrounds in your browser](public/og-image.png)

> **Working name:** Picxel. The `picxel.io` URLs are placeholders — update them when you choose a domain.

## What phase 1 includes

- Drag-and-drop, file picker, and clipboard paste.
- JPG, PNG, and WebP up to 10 MB / 4096px on the long edge.
- Three commercial-safe quality tiers:
  - **Fast** — `u2netp`, 4.4 MB, preloaded for an instant first result.
  - **Balanced** — `silueta`, 42 MB, cleaner general-purpose edges.
  - **Best** — `BEN2`, 209 MB, fine hair and detail.
- Before/after comparison slider with a checkerboard transparency preview.
- Download the result as a transparent PNG at the original resolution (capped at 4096px on the long edge).
- “Enhance” a Fast result with Balanced or Best without re-uploading.
- WebGPU when available, multi-threaded WebAssembly fallback.
- Models cached in Cache Storage after the first download.
- No auth, no database, no upload endpoint, no first-party cookies, no analytics.

## How it works

1. The image is decoded with `createImageBitmap` in the browser and capped at 4096px on the long edge.
2. The bitmap is transferred to a Web Worker.
3. The selected ONNX model runs with ONNX Runtime Web (`webgpu` bundle).
4. The mask is min-max normalised, cleaned, upscaled, and composited with the original using `destination-in` on an `OffscreenCanvas`.
5. The result is converted to a PNG `Blob` and shown through an object URL. Nothing is written to a server or database.

The Next.js page is a client component. Next handles the shell, metadata, and static export; the background-removal flow itself is unchanged from the original React implementation.

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19, Next.js 16 App Router (static export), TypeScript, Tailwind CSS 4 |
| Icons & font | `lucide-react`, self-hosted Crafty Girls (display) and Inter (body) |
| Animation | Motion (`motion/react`) for the hero arrow |
| Inference | `onnxruntime-web` 1.31.1, WebGPU → WASM |
| Models | `u2netp` (Apache-2.0), `silueta` (Apache-2.0), `BEN2` (MIT) |
| State | React hooks; no global state library |
| Tests | Vitest (pure logic), Playwright (browser flow) |
| Hosting | Any static host. Cloudflare Pages + R2 is the recommended production setup. |

The app deliberately avoids the non-commercial `RMBG-1.4` / `RMBG-2.0` models.

## Quick start

Requirements: **Node.js 20.19+ or 22.12+**, npm.

```bash
npm install
npm run models     # downloads ~255 MB of ONNX weights into public/models (gitignored)
npm run dev
```

Open <http://localhost:3000>.

`npm run dev` runs `next dev --webpack` and prepares `public/ort/` automatically. The webpack flag is used because the ONNX inference worker is bundled as a real module worker. `next build` uses the same bundler.

> The first removal downloads the selected model from your dev server. Fast is preloaded after the page settles. The model is then cached in the browser.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Next dev server on port 3000 (webpack) with COOP/COEP headers |
| `npm run models` | Downloads the three ONNX files into `public/models` |
| `npm run build` | Type-checks, exports the static app to `out/`, cleans external assets |
| `npm run preview` | Serves `out/` locally with COOP/COEP headers |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Playwright browser flow (starts the dev server if needed) |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | Oxlint |

`npm run dev` and `npm run build` run `scripts/prepare-assets.mjs` first. It copies the six ONNX Runtime WebAssembly files into `public/ort/` (gitignored). When `NEXT_PUBLIC_ORT_BASE_URL` is set, it removes `public/ort/` instead so a CDN/R2 copy is used.

`npm run build` produces `out/` because the app uses Next's `output: 'export'`. There is no Node server in production.

### Tests

```bash
npx playwright install chromium   # once
npm test
npm run test:e2e
```

The Playwright test uploads `tests/fixtures/portrait.jpg`, verifies that the result has real transparent pixels, downloads the PNG, and upgrades the result from Fast to Balanced. The Best tier is not in the default test because it is a 209 MB download and takes ~40 s on a CPU.

## Models and licences

| Tier | Model | File | Input | Size | Licence |
| --- | --- | --- | --- | --- | --- |
| Fast | u2netp / U-2-Net | `u2netp.onnx` | 320×320 | 4.4 MB | Apache-2.0 |
| Balanced | Silueta | `silueta.onnx` | 320×320 | 42.1 MB | Apache-2.0 |
| Best | BEN2 | `ben2-fp16.onnx` | 1024×1024 | 209 MB | MIT |

The models are downloaded by `npm run models` from:

- `https://huggingface.co/robertwt7/bg-remover-models` (u2netp, silueta)
- `https://huggingface.co/onnx-community/BEN2-ONNX` (BEN2 fp16)

All three permit commercial use. See [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) and `/licenses.html`. If you swap models, check the new licence before shipping.

When you replace a model file, bump both cache versions so returning visitors do not keep the old file:

- `MODEL_CACHE_VERSION` in `src/lib/models.ts` (the `?v=` query)
- `CACHE_NAME` in `src/worker/modelCache.ts` (Cache Storage bucket)

## Production builds

Next is configured with `output: 'export'`, so every build is a static site in `out/`.

### Option A — Cloudflare Pages + R2 (recommended)

Cloudflare Pages has a **25 MB per-file limit**, and the ONNX models plus the ORT WebAssembly runtime are larger than that. Keep the static app on Pages and the large files in an R2 bucket with a public custom domain.

For a beginner-friendly walkthrough using the free `*.pages.dev` and `*.r2.dev` URLs, see [`docs/cloudflare-pages-r2.md`](docs/cloudflare-pages-r2.md).

1. Log in to Wrangler, create an R2 bucket, and connect a custom domain such as `assets.example.com` (public access enabled):

```bash
npx wrangler login
npx wrangler r2 bucket create picxel-assets
```

2. Upload the models and runtime files (run `npm run models` first):

```bash
# Models
for f in public/models/*.onnx; do
  npx wrangler r2 object put "picxel-assets/models/$(basename "$f")" \
    --file="$f" \
    --content-type="application/octet-stream" \
    --cache-control="public, max-age=31536000, immutable"
done

# ORT WebAssembly runtime
for f in \
  ort-wasm-simd-threaded.asyncify.mjs \
  ort-wasm-simd-threaded.asyncify.wasm \
  ort-wasm-simd-threaded.jsep.mjs \
  ort-wasm-simd-threaded.jsep.wasm \
  ort-wasm-simd-threaded.mjs \
  ort-wasm-simd-threaded.wasm
do
  ct="application/wasm"
  case "$f" in *.mjs) ct="text/javascript" ;; esac
  npx wrangler r2 object put "picxel-assets/ort/$f" \
    --file="node_modules/onnxruntime-web/dist/$f" \
    --content-type="$ct" \
    --cache-control="public, max-age=31536000, immutable"
done
```

3. In the R2 bucket settings, add a CORS policy so the app can fetch the model and dynamic-import the runtime:

```json
[
  {
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["Content-Length", "Content-Type", "ETag"],
    "MaxAgeSeconds": 86400
  }
]
```

The bucket only contains public model and runtime files, so `*` is safe. If you
prefer, list your production and preview origins explicitly — but remember that
Cloudflare Pages preview deployments use a different `*.pages.dev` origin.

4. Create a Pages project from the repo and set:

   - Build command: `npm run build`
   - Output directory: `out`
   - Environment variables:
     - `NEXT_PUBLIC_MODEL_BASE_URL=https://assets.example.com/models`
     - `NEXT_PUBLIC_ORT_BASE_URL=https://assets.example.com/ort/` (**trailing slash required**)

5. Deploy. `public/_headers` is copied to `out/_headers` and sends the cross-origin isolation headers:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: credentialless
```

When `NEXT_PUBLIC_MODEL_BASE_URL` is set, the post-build step removes `out/models`. When `NEXT_PUBLIC_ORT_BASE_URL` is set, it removes `out/ort` and the runtime is served from R2. The build also removes the dead hashed asyncify WASM that Next/webpack emits. A production build with both variables set is about **3 MB** plus your models on R2, and CI does **not** need to run `npm run models`.

#### Why the ORT files are on R2 too

`ort-wasm-simd-threaded.jsep.wasm` and `ort-wasm-simd-threaded.asyncify.wasm` are ~28 MB each — just over the Pages per-file limit. They are served with long-lived cache headers and only fetched on first use.

### Option B — VPS or any static host without a per-file limit

If your host can serve 350 MB of static files, keep everything together:

```bash
npm run models
npm run build          # out includes models/ and ort/, ~330 MB
```

Serve `out/` with HTTPS and these headers on every route:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: credentialless
```

`npm run preview` does this locally. For production, use Nginx or Caddy.

#### Nginx

`public/_headers` is only read by hosts that support it (Cloudflare Pages, Netlify). For Nginx, add the headers explicitly:

```nginx
server {
    listen 443 ssl;
    server_name example.com;
    root /srv/picxel/out;
    index index.html;

    add_header Cross-Origin-Opener-Policy "same-origin" always;
    add_header Cross-Origin-Embedder-Policy "credentialless" always;
    add_header X-Content-Type-Options "nosniff" always;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(wasm|onnx|mjs)$ {
        add_header Cross-Origin-Opener-Policy "same-origin" always;
        add_header Cross-Origin-Embedder-Policy "credentialless" always;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

#### Caddy

```caddy
example.com {
    root * /srv/picxel/out
    encode zstd gzip
    header Cross-Origin-Opener-Policy same-origin
    header Cross-Origin-Embedder-Policy credentialless
    header X-Content-Type-Options nosniff
    try_files {path} /index.html
    file_server
}
```

HTTPS is required for `Cache Storage`, WebGPU, and other secure-context APIs. `localhost` is the exception.

### Vercel

`vercel.json` is included with the COOP/COEP headers and `outputDirectory: "out"`.
Vercel’s static file limits are too small for the 209 MB Best model, so set both
`NEXT_PUBLIC_MODEL_BASE_URL` and `NEXT_PUBLIC_ORT_BASE_URL` to your R2/CDN URLs
(as in Option A) before deploying.

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_MODEL_BASE_URL` | Production, if models are external | Folder containing `u2netp.onnx`, `silueta.onnx`, `ben2-fp16.onnx`. No trailing slash needed. |
| `NEXT_PUBLIC_ORT_BASE_URL` | Production, if the runtime is external | Folder containing the `ort-wasm-*` files. **Must end with `/`.** |

Both are build-time values baked into the client. See [`.env.example`](.env.example). The main thread sends them to the worker before the first job, so the worker itself does not depend on build-time env replacement.

### A note on build warnings

With `output: 'export'`, Next prints warnings that `headers`/redirects are not applied during export. That is expected: the only custom header is the dev-only COOP/COEP block. Production headers come from `public/_headers`, Nginx, Caddy, or Vercel.

## Project layout

```
src/
  app/
    layout.tsx          metadata, font, JSON-LD, global shell
    page.tsx            client entry for the remover
    globals.css         Tailwind 4 + custom styles
  components/           UI, uploader, quality picker, before/after, result
  hooks/useRemover.ts   state machine + object URL lifecycle
  lib/
    config.ts           NEXT_PUBLIC_* model/runtime URLs
    models.ts           model table, sizes, licences, URL builder
    image.ts            validation, decode, downscale, download helpers
    remover.ts          main-thread worker client, cancellation, configure
  worker/
    inference.worker.ts  message loop, configure, model fetch, latest-wins queue
    engine.ts            ORT session lifecycle, WebGPU → WASM fallback
    pipeline.ts          preprocess → inference → mask → PNG
    modelCache.ts        Cache Storage + download progress
    preprocess.ts        RGBA → normalised CHW tensor
    postprocess.ts       mask normalisation + alpha cleanup
public/
  fonts/                self-hosted Crafty Girls + Inter for all pages
  images/hero.png       taped before/after hero photo (WebP served first)
  _headers              Cloudflare Pages/Netlify headers
  privacy.html          privacy note
  terms.html            terms of use
  licenses.html         third-party licences
  og-image.png          1200×630 social card
  ort/                  generated by prepare-assets, gitignored
  models/               downloaded ONNX weights, gitignored
tests/
  app.spec.ts           Playwright end-to-end flow
  fixtures/portrait.jpg test image (Unsplash, see CREDITS.md)
scripts/
  fetch-models.mjs      downloads the ONNX weights
  prepare-assets.mjs    copies ORT runtime into public/ort
  clean-external-assets.mjs  removes bundled models/ORT and dead WASM from out/
  preview.mjs           static preview server with COOP/COEP
```

## Privacy model

- The app is static; there is no upload endpoint or image database.
- Images, masks, and results stay in the browser’s memory and object URLs.
- Models are cached in the browser’s Cache Storage.
- The static host and the model host see standard request metadata (IP, user agent, URL). They never receive the image.
- No first-party cookies, analytics, or advertising scripts are included.
- `public/privacy.html` and `public/terms.html` are starter legal pages. **Update the contact emails and have them reviewed before launch.** The current placeholders are `privacy@picxel.io` and `hello@picxel.io`.

## Renaming

The working brand is **Picxel**. To rename:

1. Search and replace `Picxel` / `picxel` in `src/`, `public/*.html`, `public/sitemap.xml`, `public/robots.txt`, and `README.md`.
2. Replace `public/favicon.svg` and `public/og-image.png`.
3. Update the metadata URLs in `src/app/layout.tsx` (canonical/OG) and `public/sitemap.xml`.
4. Update the contact emails in `public/privacy.html` and `public/terms.html`.
5. Optionally change the `picxel-models-v1` cache name in `src/worker/modelCache.ts`.

The name and `picxel.io` domain are placeholders; check domain availability and
trademark clearance before you launch commercially.

## Known limits & phase 2 ideas

Phase 1 is intentionally a single-image, transparent-PNG flow.

Current limits:

- Best is a 209 MB download and can take ~40 s on a CPU; WebGPU is much faster. Older phones may run out of memory.
- The mask is computed at 1024px and upscaled, so very fine hair can still need touch-up.
- No batch upload, background colour replacement, brush editing, history, accounts, or server-side processing.
- The 10 MB / 4096px limits are deliberate guardrails for mobile canvas memory.

Good phase 2 candidates:

- Replace the background with white, a colour, or a custom image.
- Batch upload + ZIP download.
- PWA install/offline mode (the models are already local after first use).
- A brush to restore/erase edges.
- Optional server/GPU “max quality” tier for remove.bg-level hair.
- More models or a model picker loaded from a manifest.
- Privacy-friendly analytics or a paid tier, if the site becomes commercial.

## Credits

- Demo photos from Unsplash (Unsplash License) — see [`CREDITS.md`](CREDITS.md).
- Crafty Girls and Inter typefaces, Lucide icons, Motion, ONNX Runtime, React, Next.js, Tailwind CSS.
- Models: U-2-Net (Apache-2.0), Silueta (Apache-2.0), BEN2 (MIT).

The project code itself has no license file. Add one if you intend to open-source it.
