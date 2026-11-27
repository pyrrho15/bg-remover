import type { Backend, ModelId } from '../lib/models'

export type JobStage = 'download' | 'load' | 'preprocess' | 'infer' | 'compose'

export interface RemoveRequest {
  type: 'remove'
  id: number
  modelId: ModelId
  bitmap: ImageBitmap
}

export interface ConfigureRequest {
  type: 'configure'
  modelBase: string
  ortBase: string
}

export interface PreloadRequest {
  type: 'preload'
  modelId: ModelId
}

export interface CancelRequest {
  type: 'cancel'
  id: number
}

export type WorkerRequest = ConfigureRequest | RemoveRequest | PreloadRequest | CancelRequest

export interface StatusResponse {
  type: 'status'
  id: number
  stage: JobStage
  message: string
  progress: number | null
}

export interface DoneResponse {
  type: 'done'
  id: number
  blob: Blob
  /** Time spent inside the model, excluding download and file decode. */
  inferenceMs: number
  backend: Backend
  width: number
  height: number
  /** Fraction of pixels with meaningful opacity. Used to detect empty masks. */
  coverage: number
}

export interface ErrorResponse {
  type: 'error'
  id: number
  message: string
}

export interface PreloadedResponse {
  type: 'preloaded'
  modelId: ModelId
}

export type WorkerResponse = StatusResponse | DoneResponse | ErrorResponse | PreloadedResponse
