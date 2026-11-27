export type ModelId = 'fast' | 'balanced' | 'best'
export type Backend = 'webgpu' | 'wasm'

export interface ModelSpec {
  id: ModelId
  name: string
  shortName: string
  tagline: string
  description: string
  file: string
  sizeMB: number
  inputSize: number
  mean: readonly [number, number, number]
  std: readonly [number, number, number]
  /** All three models emit a raw logit map that is min-max normalised. */
  post: 'minmax'
  license: 'Apache-2.0' | 'MIT'
  credit: string
}

const envBase = (import.meta.env.VITE_MODEL_BASE_URL as string | undefined)?.trim()
export const MODEL_BASE_URL = (envBase || `${import.meta.env.BASE_URL}models`).replace(/\/$/, '')
const MODEL_CACHE_VERSION = 'v1'

export const MODEL_ORDER: ModelId[] = ['fast', 'balanced', 'best']

export const MODELS: Record<ModelId, ModelSpec> = {
  fast: {
    id: 'fast',
    name: 'Fast',
    shortName: 'Fast',
    tagline: 'Instant preview',
    description: 'A tiny 4 MB model. Great for quick product shots and social posts.',
    file: 'u2netp.onnx',
    sizeMB: 4.4,
    inputSize: 320,
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    post: 'minmax',
    license: 'Apache-2.0',
    credit: 'U-2-Net (u2netp) by Xuebin Qin',
  },
  balanced: {
    id: 'balanced',
    name: 'Balanced',
    shortName: 'Balanced',
    tagline: 'Cleaner edges',
    description: 'Sharper general-purpose cutouts without the big download.',
    file: 'silueta.onnx',
    sizeMB: 42.1,
    inputSize: 320,
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    post: 'minmax',
    license: 'Apache-2.0',
    credit: 'Silueta by Xiaoyi',
  },
  best: {
    id: 'best',
    name: 'Best',
    shortName: 'Best',
    tagline: 'Fine hair & detail',
    description: 'The highest quality option. 209 MB and slower on CPUs without WebGPU.',
    file: 'ben2-fp16.onnx',
    sizeMB: 209,
    inputSize: 1024,
    mean: [0.5, 0.5, 0.5],
    std: [1, 1, 1],
    post: 'minmax',
    license: 'MIT',
    credit: 'BEN2 by Prama',
  },
}

export function modelUrl(spec: ModelSpec): string {
  return `${MODEL_BASE_URL}/${spec.file}?v=${MODEL_CACHE_VERSION}`
}

export function formatModelSize(mb: number): string {
  return mb >= 100 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`
}
