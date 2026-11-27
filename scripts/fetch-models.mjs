#!/usr/bin/env node
/**
 * Downloads the ONNX models into public/models.
 *
 * Models are not committed to git (they are large). Run this once before
 * `npm run dev`, or upload the files to your own object storage and set
 * NEXT_PUBLIC_MODEL_BASE_URL when building for production.
 */
import { createWriteStream } from 'node:fs'
import { mkdir, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'models')

const MODELS = [
  {
    file: 'u2netp.onnx',
    url: 'https://huggingface.co/robertwt7/bg-remover-models/resolve/main/onnx/u2netp.onnx',
    label: 'Fast (u2netp)',
    minBytes: 4_000_000,
  },
  {
    file: 'silueta.onnx',
    url: 'https://huggingface.co/robertwt7/bg-remover-models/resolve/main/onnx/silueta.onnx',
    label: 'Balanced (silueta)',
    minBytes: 40_000_000,
  },
  {
    file: 'ben2-fp16.onnx',
    url: 'https://huggingface.co/onnx-community/BEN2-ONNX/resolve/main/onnx/model_fp16.onnx',
    label: 'Best (BEN2)',
    minBytes: 200_000_000,
  },
]

function mb(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

async function exists(path, minBytes) {
  try {
    const info = await stat(path)
    return info.size >= minBytes
  } catch {
    return false
  }
}

async function download(model) {
  const target = join(outDir, model.file)

  if (await exists(target, model.minBytes)) {
    console.log(`✓ ${model.label} already present`)
    return
  }

  console.log(`↓ ${model.label}`)
  const res = await fetch(model.url, { redirect: 'follow' })
  if (!res.ok || !res.body) {
    throw new Error(`Could not download ${model.file}: HTTP ${res.status}`)
  }

  const total = Number(res.headers.get('content-length') || 0)
  let received = 0
  let lastTick = 0

  const body = Readable.fromWeb(res.body)
  body.on('data', (chunk) => {
    received += chunk.length
    const now = Date.now()
    if (now - lastTick < 400) return
    lastTick = now
    const pct = total ? ` (${((received / total) * 100).toFixed(0)}%)` : ''
    process.stdout.write(`  ${mb(received)}${pct}\r`)
  })

  await pipeline(body, createWriteStream(target))
  process.stdout.write(' '.repeat(40) + '\r')
  console.log(`✓ ${model.label} (${mb(received)})`)
}

await mkdir(outDir, { recursive: true })
for (const model of MODELS) {
  await download(model)
}
console.log('\nModels ready in public/models')
