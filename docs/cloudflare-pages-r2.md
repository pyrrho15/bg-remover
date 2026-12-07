# Deploy Picxel on Cloudflare Pages + R2

This is the free setup:

- App: Cloudflare Pages → `https://<project>.pages.dev`
- Models + ONNX Runtime: Cloudflare R2 → `https://pub-<hash>.r2.dev`

You do **not** need a custom domain for this. R2 requires a payment method on
file, but usage within the free tier is not charged.

## 1. Create the R2 bucket

1. Open the Cloudflare dashboard.
2. Go to **R2 Object Storage**.
3. Create a bucket named `picxel-assets` (or any name you like).
4. Open the bucket → **Settings** → **Public access**.
5. Enable the **R2.dev subdomain**.
6. Copy the URL. It looks like:

```text
https://pub-1234567890abcdef.r2.dev
```

> The `r2.dev` URL is fine for a personal launch. Cloudflare rate-limits it and
> recommends a custom domain for high-traffic production use.

## 2. Upload the models and ONNX Runtime

Install dependencies and make sure the models exist locally:

```bash
npm install
npm run models
```

Log in to Wrangler and create the bucket (skip this if you created it in the
dashboard):

```bash
npx wrangler login
npx wrangler r2 bucket create picxel-assets
```

Then upload everything with the helper script:

```bash
R2_BUCKET=picxel-assets bash scripts/upload-r2.sh
```

This uploads:

- `public/models/u2netp.onnx`
- `public/models/silueta.onnx`
- `public/models/ben2-fp16.onnx`
- The six `ort-wasm-*` runtime files from `node_modules/onnxruntime-web/dist`

It also sets the correct `Content-Type` and immutable cache headers. The `.mjs`
files must be served as `text/javascript`; R2's upload metadata matters here.

## 3. Configure R2 CORS

In the bucket:

1. **Settings** → **CORS Policy** → **Add CORS policy**.
2. Paste:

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

The bucket contains only public model/runtime files, so `*` is safe. If you want
to restrict it, use your exact Pages URL instead:

```json
"AllowedOrigins": ["https://picxel.pages.dev"]
```

Remember to include preview URLs if you use Pages preview deployments.

## 4. Create the Pages project (GitHub method)

If the project is not on GitHub yet:

```bash
git add .
git commit -m "Prepare Picxel for deployment"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

Then in Cloudflare:

1. **Workers & Pages** → **Create application** → **Pages**.
2. **Connect to Git**.
3. Select the repository.
4. Use these build settings:

| Setting | Value |
| --- | --- |
| Framework preset | `Next.js (Static HTML Export)` or `None` |
| Build command | `npm run build` |
| Build output directory | `out` |
| Node version | `22` |

5. Add these environment variables:

```text
NEXT_PUBLIC_MODEL_BASE_URL=https://pub-1234567890abcdef.r2.dev/models
NEXT_PUBLIC_ORT_BASE_URL=https://pub-1234567890abcdef.r2.dev/ort/
NODE_VERSION=22
```

Important:

- `NEXT_PUBLIC_ORT_BASE_URL` **must end with `/`**.
- `NEXT_PUBLIC_MODEL_BASE_URL` should **not** end with `/`.
- These are build-time variables. If you change them, redeploy.
- The app reads the models from R2, not from the Pages bundle.

6. Click **Save and Deploy**.

Your app will be live at something like:

```text
https://picxel.pages.dev
```

If `picxel` is already taken as a Pages project name, choose a unique name such
as `picxel-app`; the URL is based on the project name.

## 5. Test the deployment

Open the `.pages.dev` URL and verify:

1. The page loads.
2. Upload an image.
3. Background removal completes.
4. Download the PNG.

If something fails, check the browser Network tab:

- **404 on model files** → wrong R2 path or bucket key.
- **CORS error** → fix the R2 CORS policy.
- **Failed to fetch dynamically imported module** → an `.mjs` file has the wrong
  Content-Type or CORS is blocking it.
- **Page 404** → build output directory is not `out`.
- **Build fails on a file over 25 MB** → the R2 environment variables were not
  set at build time, so models/ORT were bundled.

## Alternative: deploy directly without GitHub

If you do not want to connect GitHub, build locally with the R2 URLs and upload
the static output:

```bash
NEXT_PUBLIC_MODEL_BASE_URL=https://pub-1234567890abcdef.r2.dev/models \
NEXT_PUBLIC_ORT_BASE_URL=https://pub-1234567890abcdef.r2.dev/ort/ \
npm run build

npx wrangler pages project create picxel
npx wrangler pages deploy out --project-name picxel
```

The exported app in `out` should be only a few MB. Do not build without the R2
environment variables, or the build will try to include the large models.

## Optional: custom domain later

You can buy a domain and connect it to Pages later:

- Pages → project → **Custom domains** → add `picxel.com` or similar.
- If you also want a branded model URL, connect a custom domain to the R2 bucket
  and update `NEXT_PUBLIC_MODEL_BASE_URL` / `NEXT_PUBLIC_ORT_BASE_URL`.
- Update the canonical/OG URLs in `src/app/layout.tsx`, plus `public/sitemap.xml`
  and `public/robots.txt`, to the final domain.

## Free-tier checklist

- Pages free plan: 500 builds/month, unlimited requests/bandwidth.
- Pages per-file limit: 25 MB. The app bundle should stay small because models
  and ORT are on R2.
- R2 free tier: 10 GB storage, free egress, 1M Class A / 10M Class B operations
  per month.
- R2 requires a payment method on file, but you are not charged within the free
  limits.
