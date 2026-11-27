import * as ort from 'onnxruntime-web/webgpu'
import type { Backend, ModelId } from '../lib/models'

interface LoadedModel {
  modelId: ModelId
  session: ort.InferenceSession
  backend: Backend
  inputName: string
  outputName: string
}

export interface RunResult {
  data: Float32Array
  width: number
  height: number
  backend: Backend
}

let current: LoadedModel | null = null
let backendsPromise: Promise<Backend[]> | null = null

async function getBackends(): Promise<Backend[]> {
  backendsPromise ??= (async () => {
    const gpu = (navigator as Navigator & {
      gpu?: { requestAdapter(): Promise<unknown | null> }
    }).gpu

    if (!gpu) return ['wasm'] as Backend[]

    try {
      const adapter = await gpu.requestAdapter()
      return adapter ? (['webgpu', 'wasm'] as Backend[]) : (['wasm'] as Backend[])
    } catch {
      return ['wasm'] as Backend[]
    }
  })()

  return backendsPromise
}

async function createSession(buffer: ArrayBuffer, backend: Backend): Promise<ort.InferenceSession> {
  return ort.InferenceSession.create(buffer, {
    executionProviders: [backend],
    graphOptimizationLevel: 'all',
  })
}

async function unload(): Promise<void> {
  if (!current) return
  const previous = current
  current = null
  try {
    await previous.session.release()
  } catch {
    // A failed release should not block loading the next model.
  }
}

function halfToFloat(half: Uint16Array): Float32Array {
  const out = new Float32Array(half.length)
  for (let i = 0; i < half.length; i++) {
    const h = half[i]
    const sign = h & 0x8000 ? -1 : 1
    const exponent = (h >> 10) & 0x1f
    const fraction = h & 0x3ff
    if (exponent === 0) out[i] = sign * 2 ** -14 * (fraction / 1024)
    else if (exponent === 31) out[i] = fraction ? Number.NaN : sign * Infinity
    else out[i] = sign * 2 ** (exponent - 15) * (1 + fraction / 1024)
  }
  return out
}

function asFloat32(data: ort.Tensor.DataType): Float32Array {
  if (data instanceof Float32Array) return data
  if (data instanceof Uint16Array) return halfToFloat(data)
  throw new Error(`Unexpected model output type: ${data.constructor.name}`)
}

export function hasModel(modelId: ModelId): boolean {
  return current?.modelId === modelId
}

export async function loadModel(modelId: ModelId, buffer: ArrayBuffer): Promise<LoadedModel> {
  if (current?.modelId === modelId) return current

  await unload()
  const backends = await getBackends()
  let lastError: unknown = null

  for (const backend of backends) {
    try {
      const session = await createSession(buffer, backend)
      const loaded: LoadedModel = {
        modelId,
        session,
        backend,
        inputName: session.inputNames[0],
        outputName: session.outputNames[0],
      }
      current = loaded
      return loaded
    } catch (error) {
      lastError = error
    }
  }

  throw new Error(
    `This browser could not start the ${modelId} model. ${
      lastError instanceof Error ? lastError.message : ''
    }`.trim(),
  )
}

async function runOnce(model: LoadedModel, input: Float32Array, size: number): Promise<RunResult> {
  const tensor = new ort.Tensor('float32', input, [1, 3, size, size])
  let results: ort.InferenceSession.OnnxValueMapType

  try {
    results = await model.session.run({ [model.inputName]: tensor })
  } finally {
    tensor.dispose()
  }

  const output = results[model.outputName]
  if (!output || !(output instanceof ort.Tensor)) {
    for (const value of Object.values(results)) value.dispose()
    throw new Error('The model returned no mask.')
  }

  const dims = output.dims
  const width = dims[dims.length - 1]
  const height = dims[dims.length - 2]

  if (!width || !height) {
    for (const value of Object.values(results)) value.dispose()
    throw new Error('The model returned an unexpected mask shape.')
  }

  const data = asFloat32(await output.getData())

  for (const value of Object.values(results)) value.dispose()

  return { data, width, height, backend: model.backend }
}

export async function runModel(
  modelId: ModelId,
  buffer: ArrayBuffer,
  input: Float32Array,
  size: number,
): Promise<RunResult> {
  const model = await loadModel(modelId, buffer)

  try {
    return await runOnce(model, input, size)
  } catch (error) {
    // A WebGPU session can be created and still fail on some drivers. Retry
    // once on WASM before surfacing the error.
    if (model.backend !== 'webgpu') throw error

    await unload()
    try {
      const session = await createSession(buffer, 'wasm')
      const retried: LoadedModel = {
        modelId,
        session,
        backend: 'wasm',
        inputName: session.inputNames[0],
        outputName: session.outputNames[0],
      }
      current = retried
      return await runOnce(retried, input, size)
    } catch {
      throw error
    }
  }
}
