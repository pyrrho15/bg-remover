#!/usr/bin/env node
/**
 * Next copies public/ into out/ verbatim. When models or the ORT runtime are
 * served from R2/CDN, remove the local copies from the export so Cloudflare
 * Pages and similar hosts stay under their per-file limits.
 */
import nextEnv from '@next/env'
import { readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

const { loadEnvConfig } = nextEnv
loadEnvConfig(process.cwd(), false)

const out = join(process.cwd(), 'out')

// Next/webpack also emits onnxruntime-web's default asyncify wasm as a hashed
// media asset because the package references it with `new URL(...)`. The app
// always points ONNX Runtime at public/ort or the external CDN via wasmPaths,
// so this emitted copy is dead weight.
try {
  const media = join(out, '_next', 'static', 'media')
  for (const file of await readdir(media)) {
    if (file.startsWith('ort-wasm-') && (file.endsWith('.wasm') || file.endsWith('.mjs'))) {
      await rm(join(media, file), { force: true })
    }
  }
} catch {
  // Nothing emitted.
}

if (process.env.NEXT_PUBLIC_MODEL_BASE_URL?.trim()) {
  await rm(join(out, 'models'), { recursive: true, force: true })
  console.log('Removed out/models (models are served externally)')
}

if (process.env.NEXT_PUBLIC_ORT_BASE_URL?.trim()) {
  await rm(join(out, 'ort'), { recursive: true, force: true })
  console.log('Removed out/ort (runtime is served externally)')
}
