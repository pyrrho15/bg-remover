/**
 * Convert RGBA pixels (already drawn at the model's square input size) into a
 * normalised CHW float tensor. Kept pure so it can be unit-tested without a
 * browser.
 */
export function rgbaToCHW(
  rgba: Uint8ClampedArray | Uint8Array,
  size: number,
  mean: readonly [number, number, number],
  std: readonly [number, number, number],
): Float32Array {
  const plane = size * size
  const out = new Float32Array(plane * 3)

  for (let i = 0; i < plane; i++) {
    const p = i * 4
    out[i] = (rgba[p] / 255 - mean[0]) / std[0]
    out[plane + i] = (rgba[p + 1] / 255 - mean[1]) / std[1]
    out[plane * 2 + i] = (rgba[p + 2] / 255 - mean[2]) / std[2]
  }

  return out
}
