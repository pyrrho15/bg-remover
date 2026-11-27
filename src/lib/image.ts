export const MAX_FILE_BYTES = 10 * 1024 * 1024
export const MAX_INPUT_DIMENSION = 4096
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const ACCEPT_ATTRIBUTE = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'

const EXTENSION_RE = /\.(jpe?g|png|webp)$/i
const HEIC_RE = /\.(heic|heif)$/i

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function fileBaseName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '').trim()
  // Keep the download attribute to a single, boring filename.
  const safe = base.replace(/[\\/:*?"<>|]+/g, '-').slice(0, 80)
  return safe || 'image'
}

/** Returns a user-facing error, or null when the file can be attempted. */
export function validateFile(file: File): string | null {
  if (file.size === 0) return 'That file is empty.'

  if (file.size > MAX_FILE_BYTES) {
    return `That image is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`
  }

  const typeOk =
    (ACCEPTED_TYPES as readonly string[]).includes(file.type) ||
    (!file.type && EXTENSION_RE.test(file.name))

  if (!typeOk) {
    if (HEIC_RE.test(file.name) || file.type === 'image/heic' || file.type === 'image/heif') {
      return 'HEIC photos are not supported yet. Export the photo as JPG or PNG and try again.'
    }
    return 'Please choose a JPG, PNG, or WebP image.'
  }

  return null
}

function canvasToBitmap(
  bitmap: ImageBitmap,
  width: number,
  height: number,
): Promise<ImageBitmap> {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('This browser could not resize the image.')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, width, height)
    return Promise.resolve(canvas.transferToImageBitmap())
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser could not resize the image.')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, width, height)
  return createImageBitmap(canvas)
}

/**
 * Decode a file, respecting EXIF orientation, and cap very large images so a
 * phone browser does not run out of canvas memory. The long edge never exceeds
 * MAX_INPUT_DIMENSION.
 */
export async function decodeImage(file: Blob): Promise<ImageBitmap> {
  let bitmap: ImageBitmap

  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(
      'We could not read that image. It may be damaged or use an unsupported format.',
    )
  }

  if (!bitmap.width || !bitmap.height) {
    bitmap.close()
    throw new Error('That image has no visible pixels.')
  }

  const longest = Math.max(bitmap.width, bitmap.height)
  if (longest <= MAX_INPUT_DIMENSION) return bitmap

  const scale = MAX_INPUT_DIMENSION / longest
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  try {
    const resized = await canvasToBitmap(bitmap, width, height)
    bitmap.close()
    return resized
  } catch (error) {
    bitmap.close()
    throw error
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Give the browser a tick to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
