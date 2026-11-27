import { readdirSync, rmSync } from 'node:fs'
import { isAbsolute, join, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

// Multi-threaded WASM needs SharedArrayBuffer, which browsers only expose on
// cross-origin-isolated pages. WebGPU works without these headers, but the
// CPU fallback should be fast too.
const isolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless',
}

function outDirPath(outDir: string): string {
  return isAbsolute(outDir) ? outDir : resolve(process.cwd(), outDir)
}

// Vite still emits onnxruntime-web's default asyncify wasm as a hashed asset
// because the package references it with `new URL(..., import.meta.url)`. We
// always load the runtime from `wasmPaths` instead, so that emitted copy is
// dead weight (and too large for Cloudflare Pages).
function dropUnusedOrtAssets(): Plugin {
  let outDir = 'dist'
  return {
    name: 'cutora-drop-unused-ort-assets',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const assets = join(outDirPath(outDir), 'assets')
      try {
        for (const file of readdirSync(assets)) {
          if (file.startsWith('ort-wasm-') && file.endsWith('.wasm')) {
            rmSync(join(assets, file))
          }
        }
      } catch {
        // Nothing to clean up.
      }
    },
  }
}

// public/ is copied into dist verbatim. When models are served from object
// storage, remove the multi-hundred-megabyte bundle the build just copied.
function dropBundledModels(enabled: boolean): Plugin {
  let outDir = 'dist'
  return {
    name: 'cutora-drop-bundled-models',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      if (!enabled) return
      rmSync(join(outDirPath(outDir), 'models'), { recursive: true, force: true })
    },
  }
}

const ortFiles = [
  'ort-wasm-simd-threaded.asyncify.mjs',
  'ort-wasm-simd-threaded.asyncify.wasm',
  'ort-wasm-simd-threaded.jsep.mjs',
  'ort-wasm-simd-threaded.jsep.wasm',
  'ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm',
]

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  const ortIsExternal = Boolean(env.VITE_ORT_BASE_URL)
  const modelsAreExternal = Boolean(env.VITE_MODEL_BASE_URL)

  const ortTargets = ortFiles.map((file) => ({
    src: `node_modules/onnxruntime-web/dist/${file}`,
    dest: 'ort',
    rename: { stripBase: true as const },
  }))

  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(ortIsExternal ? [] : [viteStaticCopy({ targets: ortTargets })]),
      dropUnusedOrtAssets(),
      dropBundledModels(modelsAreExternal),
    ],
    server: { headers: isolationHeaders },
    preview: { headers: isolationHeaders },
    worker: { format: 'es' },
    optimizeDeps: { exclude: ['onnxruntime-web'] },
  }
})
