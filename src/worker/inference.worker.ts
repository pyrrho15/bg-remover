/// <reference lib="webworker" />
import * as ort from 'onnxruntime-web/webgpu'
import { formatModelSize, MODELS, modelUrl, type ModelId } from '../lib/models'
import { hasModel, loadModel } from './engine'
import { fetchModel } from './modelCache'
import { removeBackground } from './pipeline'
import type {
  JobStage,
  RemoveRequest,
  WorkerRequest,
  WorkerResponse,
} from './protocol'

declare const self: DedicatedWorkerGlobalScope

// The main thread configures these before the first job. Locally the runtime
// is served from /ort/; in production it can live on a CDN/R2.
let modelBase = '/models'
let ortBase = '/ort/'
ort.env.wasm.wasmPaths = ortBase
ort.env.wasm.numThreads = self.crossOriginIsolated
  ? Math.min(navigator.hardwareConcurrency || 4, 8)
  : 1
ort.env.logLevel = 'error'

const post = (message: WorkerResponse) => self.postMessage(message)

let running = false
let pending: RemoveRequest | null = null
let activeId = 0
let activeAbort: AbortController | null = null
let preloadAbort: AbortController | null = null
let preloading: ModelId | null = null

function status(
  id: number,
  stage: JobStage,
  message: string,
  progress: number | null = null,
): void {
  post({ type: 'status', id, stage, message, progress })
}

async function preload(modelId: ModelId): Promise<void> {
  if (running || preloading || hasModel(modelId)) return

  preloading = modelId
  preloadAbort = new AbortController()

  try {
    // Only warm the HTTP/Cache Storage copy. Creating a session here would
    // race with the first user upload and waste memory if they pick another
    // quality tier.
    await fetchModel(modelUrl(MODELS[modelId], modelBase), () => {}, preloadAbort.signal)
    post({ type: 'preloaded', modelId })
  } catch {
    // Preloading is an optimisation; a failure here is silent.
  } finally {
    preloading = null
    preloadAbort = null
  }
}

async function processJob(req: RemoveRequest): Promise<void> {
  const { id, modelId, bitmap } = req
  const spec = MODELS[modelId]
  const alreadyLoaded = hasModel(modelId)
  const controller = new AbortController()
  let handedOff = false

  activeId = id
  activeAbort = controller

  try {
    const buffer = await fetchModel(
      modelUrl(spec, modelBase),
      ({ loaded, total }) => {
        if (alreadyLoaded) return
        const progress = total ? loaded / total : null
        const pct = progress === null ? '' : ` · ${Math.round(progress * 100)}%`
        status(
          id,
          'download',
          `Downloading the ${spec.name} model (${formatModelSize(spec.sizeMB)})${pct}`,
          progress,
        )
      },
      controller.signal,
    )

    if (controller.signal.aborted) {
      bitmap.close()
      return
    }

    if (!alreadyLoaded) {
      status(id, 'load', 'Warming up the model…')
      await loadModel(modelId, buffer)
    }

    if (controller.signal.aborted) {
      bitmap.close()
      return
    }

    handedOff = true
    const result = await removeBackground(bitmap, spec, buffer, (stage, message) => {
      status(id, stage, message)
    })

    post({
      type: 'done',
      id,
      blob: result.blob,
      inferenceMs: result.inferenceMs,
      backend: result.backend,
      width: result.width,
      height: result.height,
      coverage: result.coverage,
    })
  } catch (error) {
    if (!controller.signal.aborted) {
      post({
        type: 'error',
        id,
        message:
          error instanceof Error
            ? error.message
            : 'Something went wrong while removing the background.',
      })
    }
  } finally {
    if (!handedOff) bitmap.close()
    if (activeId === id) {
      activeAbort = null
      activeId = 0
    }
  }
}

async function drain(): Promise<void> {
  if (running) return

  running = true
  try {
    while (pending) {
      const job = pending
      pending = null
      await processJob(job)
    }
  } finally {
    running = false
  }
}

self.addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  const req = event.data

  if (req.type === 'configure') {
    modelBase = req.modelBase.replace(/\/$/, '')
    ortBase = req.ortBase.endsWith('/') ? req.ortBase : `${req.ortBase}/`
    ort.env.wasm.wasmPaths = ortBase
    return
  }

  if (req.type === 'cancel') {
    if (pending?.id === req.id) {
      pending.bitmap.close()
      pending = null
    }
    if (activeId === req.id) activeAbort?.abort()
    return
  }

  if (req.type === 'preload') {
    void preload(req.modelId)
    return
  }

  // Latest upload wins. Stop an in-flight model download, drop the previous
  // queued bitmap, and run this one next.
  preloadAbort?.abort()
  activeAbort?.abort()
  if (pending) pending.bitmap.close()
  pending = req
  void drain()
})
