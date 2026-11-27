export interface MaskResult {
  alpha: Uint8ClampedArray
  width: number
  height: number
  /** Fraction of pixels that are more than 5% opaque. */
  coverage: number
}

/**
 * The models all emit a single-channel logit map (sometimes [1,1,H,W]). The
 * useful range is per-image, so normalise it to 0..255 and then measure how much
 * of the image survived. A near-empty mask usually means no clear subject.
 */
export function rawMaskToAlpha(
  raw: Float32Array,
  width: number,
  height: number,
): MaskResult {
  const count = width * height
  const alpha = new Uint8ClampedArray(count)

  let min = Infinity
  let max = -Infinity
  for (let i = 0; i < count; i++) {
    const v = raw[i]
    if (v < min) min = v
    if (v > max) max = v
  }

  const range = max - min
  if (!Number.isFinite(range) || range < 1e-6) {
    return { alpha, width, height, coverage: 0 }
  }

  const scale = 255 / range
  let opaque = 0

  for (let i = 0; i < count; i++) {
    const value = Math.round((raw[i] - min) * scale)
    alpha[i] = value
    if (value > 12) opaque++
  }

  return { alpha, width, height, coverage: opaque / count }
}

/**
 * Tighten the extreme ends of the alpha ramp slightly. This removes faint
 * background haze without eating into the soft hair pixels in the middle.
 */
export function cleanAlpha(alpha: Uint8ClampedArray): Uint8ClampedArray {
  const out = new Uint8ClampedArray(alpha.length)
  for (let i = 0; i < alpha.length; i++) {
    const v = alpha[i]
    if (v <= 2) out[i] = 0
    else if (v >= 253) out[i] = 255
    else out[i] = v
  }
  return out
}
