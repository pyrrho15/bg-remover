#!/usr/bin/env bash
set -euo pipefail

# Upload Picxel's model and ONNX Runtime files to an R2 bucket.
# Usage:
#   R2_BUCKET=picxel-assets bash scripts/upload-r2.sh
#
# Requires:
#   - npx (Node.js installed)
#   - `npx wrangler login` already completed
#   - the target bucket already created

BUCKET="${R2_BUCKET:-picxel-assets}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v npx >/dev/null 2>&1; then
  echo "npx is required. Install Node.js first." >&2
  exit 1
fi

if ! compgen -G "public/models/*.onnx" >/dev/null; then
  echo "No models found in public/models." >&2
  echo "Run: npm run models" >&2
  exit 1
fi

ORT_DIR="node_modules/onnxruntime-web/dist"
ORT_FILES=(
  ort-wasm-simd-threaded.asyncify.mjs
  ort-wasm-simd-threaded.asyncify.wasm
  ort-wasm-simd-threaded.jsep.mjs
  ort-wasm-simd-threaded.jsep.wasm
  ort-wasm-simd-threaded.mjs
  ort-wasm-simd-threaded.wasm
)

cache_control="public, max-age=31536000, immutable"

echo "Uploading models to bucket: $BUCKET"
for file in public/models/*.onnx; do
  echo "  → models/$(basename "$file")"
  npx wrangler r2 object put "$BUCKET/models/$(basename "$file")" \
    --file="$file" \
    --content-type="application/octet-stream" \
    --cache-control="$cache_control" \
    --remote
done

echo "Uploading ONNX Runtime files to bucket: $BUCKET"
for file in "${ORT_FILES[@]}"; do
  if [[ ! -f "$ORT_DIR/$file" ]]; then
    echo "Missing $ORT_DIR/$file. Run npm install." >&2
    exit 1
  fi

  content_type="application/wasm"
  if [[ "$file" == *.mjs ]]; then
    content_type="text/javascript"
  fi

  echo "  → ort/$file"
  npx wrangler r2 object put "$BUCKET/ort/$file" \
    --file="$ORT_DIR/$file" \
    --content-type="$content_type" \
    --cache-control="$cache_control" \
    --remote
done

echo "Done."
echo "Use these URLs:"
echo "  NEXT_PUBLIC_MODEL_BASE_URL=https://<your-r2-public-host>/models"
echo "  NEXT_PUBLIC_ORT_BASE_URL=https://<your-r2-public-host>/ort/"
