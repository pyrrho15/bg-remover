import type { Backend, ModelSpec } from '../lib/models'
import { runModel } from './engine'
import { cleanAlpha, rawMaskToAlpha } from './postprocess'
import { rgbaToCHW } from './preprocess'
import type { JobStage } from './protocol'

export interface PipelineResult {
  blob: Blob
  width: number
  height: number
  coverage: number
  backend: Backend
  inferenceMs: number
}

export type Reporter = (stage: JobStage, message: string) => void

function context(canvas: OffscreenCanvas): OffscreenCanvasRenderingContext2D {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('This browser could not create a 2D canvas context.')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  return ctx
}

export async function removeBackground(
  bitmap: ImageBitmap,
  spec: ModelSpec,
  modelBuffer: ArrayBuffer,
  report: Reporter,
): Promise<PipelineResult> {
  const width = bitmap.width
  const height = bitmap.height
  let closed = false

  const closeBitmap = () => {
    if (closed) return
    closed = true
    bitmap.close()
  }

  try {
    // The models expect a square input. Squashing is what they were trained
    // with, and the mask is stretched back to the original aspect ratio below.
    report('preprocess', 'Preparing image…')
    const inputCanvas = new OffscreenCanvas(spec.inputSize, spec.inputSize)
    const inputCtx = context(inputCanvas)
    inputCtx.drawImage(bitmap, 0, 0, spec.inputSize, spec.inputSize)
    const pixels = inputCtx.getImageData(0, 0, spec.inputSize, spec.inputSize).data
    const tensor = rgbaToCHW(pixels, spec.inputSize, spec.mean, spec.std)

    report('infer', 'Finding the subject…')
    const inferenceStart = performance.now()
    const result = await runModel(spec.id, modelBuffer, tensor, spec.inputSize)
    const inferenceMs = performance.now() - inferenceStart

    report('compose', 'Cleaning up the edges…')
    const mask = rawMaskToAlpha(result.data, result.width, result.height)
    const alpha = cleanAlpha(mask.alpha)

    if (mask.coverage < 0.0005) {
      throw new Error(
        'We could not find a clear subject in this image. Try a photo with a person, product, or animal in the foreground.',
      )
    }

    const maskImage = new ImageData(mask.width, mask.height)
    for (let i = 0; i < alpha.length; i++) {
      maskImage.data[i * 4 + 3] = alpha[i]
    }

    const maskCanvas = new OffscreenCanvas(mask.width, mask.height)
    context(maskCanvas).putImageData(maskImage, 0, 0)

    const outputCanvas = new OffscreenCanvas(width, height)
    const outputCtx = context(outputCanvas)
    outputCtx.drawImage(bitmap, 0, 0, width, height)
    closeBitmap()

    // destination-in multiplies the original alpha by the mask alpha. Doing
    // this on the canvas avoids allocating two full-size RGBA arrays in JS.
    outputCtx.globalCompositeOperation = 'destination-in'
    outputCtx.drawImage(maskCanvas, 0, 0, width, height)
    outputCtx.globalCompositeOperation = 'source-over'

    const blob = await outputCanvas.convertToBlob({ type: 'image/png' })

    return {
      blob,
      width,
      height,
      coverage: mask.coverage,
      backend: result.backend,
      inferenceMs,
    }
  } catch (error) {
    closeBitmap()
    throw error
  }
}
