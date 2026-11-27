#!/usr/bin/env node
/**
 * Prepares the browser assets that live outside the Next.js bundle:
 * - copies the ONNX Runtime WebAssembly runtime into public/ort
 * - optionally warns when the local model files are missing
 *
 * Runs automatically before `next dev` and `next build`.
 */
import nextEnv from '@next/env'
import { access, cp, mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

const { loadEnvConfig } = nextEnv

// npm runs `predev`/`prebuild` before Next starts, so load the same env files
// Next would use. `--dev` selects the development env set.
loadEnvConfig(process.cwd(), process.argv.includes('--dev'))

const root = process.cwd()
const ortDir = join(root, 'public', 'ort')
const ortSource = join(root, 'node_modules', 'onnxruntime-web', 'dist')

const ORT_FILES = [
  'ort-wasm-simd-threaded.asyncify.mjs',
  'ort-wasm-simd-threaded.asyncify.wasm',
  'ort-wasm-simd-threaded.jsep.mjs',
  'ort-wasm-simd-threaded.jsep.wasm',
  'ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm',
]

const ortExternal = Boolean(process.env.NEXT_PUBLIC_ORT_BASE_URL?.trim())
const modelsExternal = Boolean(process.env.NEXT_PUBLIC_MODEL_BASE_URL?.trim())

if (ortExternal) {
  // Do not copy a 70 MB runtime into an export that will be deployed to a host
  // with a 25 MB per-file limit.
  await rm(ortDir, { recursive: true, force: true })
  console.log('ORT runtime is external; skipped public/ort')
} else {
  await mkdir(ortDir, { recursive: true })
  for (const file of ORT_FILES) {
    await cp(join(ortSource, file), join(ortDir, file))
  }
  console.log(`Copied ${ORT_FILES.length} ORT runtime files to public/ort`)
}

if (!modelsExternal) {
  try {
    await access(join(root, 'public', 'models', 'u2netp.onnx'))
  } catch {
    console.warn(
      'public/models is empty. Run "npm run models" before using the app, or set NEXT_PUBLIC_MODEL_BASE_URL.',
    )
  }
}
