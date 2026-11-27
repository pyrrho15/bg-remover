import type { Backend, ModelId } from './models'
import { MODEL_BASE_URL, ORT_BASE_URL } from './config'
import { decodeImage } from './image'
import type { JobStage, WorkerResponse } from '../worker/protocol'

export interface RemoveResult {
  blob: Blob
  width: number
  height: number
  backend: Backend
  inferenceMs: number
  coverage: number
}

export interface RemoveStatus {
  stage: JobStage
  message: string
  progress: number | null
}

export class SupersededError extends Error {
  constructor() {
    super('superseded')
    this.name = 'SupersededError'
  }
}

type StatusHandler = (status: RemoveStatus) => void

interface Job {
  id: number
  onStatus: StatusHandler
  resolve: (result: RemoveResult) => void
  reject: (error: Error) => void
}

class RemoverClient {
  private worker: Worker | null = null
  private job: Job | null = null
  private lastId = 0
  private generation = 0
  private preloadedListeners = new Set<(modelId: ModelId) => void>()

  private onMessage = (event: MessageEvent<WorkerResponse>) => {
    const message = event.data

    if (message.type === 'preloaded') {
      for (const listener of this.preloadedListeners) listener(message.modelId)
      return
    }

    const job = this.job
    if (!job || message.id !== job.id) return

    if (message.type === 'status') {
      job.onStatus({
        stage: message.stage,
        message: message.message,
        progress: message.progress,
      })
      return
    }

    this.job = null

    if (message.type === 'done') {
      job.resolve({
        blob: message.blob,
        width: message.width,
        height: message.height,
        backend: message.backend,
        inferenceMs: message.inferenceMs,
        coverage: message.coverage,
      })
    } else {
      job.reject(new Error(message.message))
    }
  }

  private onWorkerError = () => {
    this.generation += 1
    const job = this.job
    this.job = null
    this.worker?.terminate()
    this.worker = null
    job?.reject(
      new Error(
        'The background remover stopped unexpectedly. This usually means the browser ran out of memory — try a smaller image or the Fast model, then reload.',
      ),
    )
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker

    const worker = new Worker(new URL('../worker/inference.worker.ts', import.meta.url), {
      type: 'module',
    })
    worker.addEventListener('message', this.onMessage)
    worker.addEventListener('error', this.onWorkerError)
    worker.postMessage({
      type: 'configure',
      modelBase: MODEL_BASE_URL,
      ortBase: ORT_BASE_URL,
    })
    this.worker = worker
    return worker
  }

  async remove(
    file: Blob,
    modelId: ModelId,
    onStatus: StatusHandler,
  ): Promise<RemoveResult> {
    const generation = ++this.generation

    // Decode on the main thread so we can validate dimensions and downscale
    // before transferring a potentially huge bitmap into the worker.
    const bitmap = await decodeImage(file)

    // A second upload (or a cancel) can arrive while a large image is decoding.
    if (generation !== this.generation) {
      bitmap.close()
      throw new SupersededError()
    }

    const worker = this.ensureWorker()
    const id = ++this.lastId

    if (this.job) {
      const previous = this.job
      this.job = null
      worker.postMessage({ type: 'cancel', id: previous.id })
      previous.reject(new SupersededError())
    }

    return new Promise<RemoveResult>((resolve, reject) => {
      this.job = { id, onStatus, resolve, reject }
      worker.postMessage({ type: 'remove', id, modelId, bitmap }, [bitmap])
    })
  }

  cancel(id?: number): void {
    const job = this.job
    if (id !== undefined && job && job.id !== id) return

    this.generation += 1
    if (!job) return

    this.job = null

    // ONNX Runtime cannot interrupt an inference already in progress, so the
    // only reliable way to cancel a 20–40 second Best run on CPU is to stop the
    // worker. The next job gets a fresh worker and reloads from Cache Storage.
    this.worker?.terminate()
    this.worker = null
    job.reject(new DOMException('Cancelled', 'AbortError'))
  }

  preload(modelId: ModelId): void {
    this.ensureWorker().postMessage({ type: 'preload', modelId })
  }

  onPreloaded(listener: (modelId: ModelId) => void): () => void {
    this.preloadedListeners.add(listener)
    return () => this.preloadedListeners.delete(listener)
  }

  destroy(): void {
    this.cancel()
    this.worker?.terminate()
    this.worker = null
    this.preloadedListeners.clear()
  }
}

let shared: RemoverClient | null = null

export function getRemover(): RemoverClient {
  shared ??= new RemoverClient()
  return shared
}

export function canPreload(): boolean {
  if (typeof navigator === 'undefined') return false
  if (!navigator.onLine) return false

  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }).connection

  if (connection?.saveData) return false
  if (connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g') return false
  return true
}
