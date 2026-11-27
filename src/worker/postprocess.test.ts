import { describe, expect, it } from 'vitest'
import { cleanAlpha, rawMaskToAlpha } from './postprocess'

describe('rawMaskToAlpha', () => {
  it('stretches the useful range to 0..255', () => {
    const result = rawMaskToAlpha(new Float32Array([-1, 0, 1, 3]), 2, 2)

    expect(Array.from(result.alpha)).toEqual([0, 64, 128, 255])
    expect(result.width).toBe(2)
    expect(result.height).toBe(2)
  })

  it('reports coverage only for meaningfully opaque pixels', () => {
    const result = rawMaskToAlpha(new Float32Array([-1, 0, 1, 3]), 2, 2)

    // 64 is above the 12 threshold, 128 and 255 too; 0 is not.
    expect(result.coverage).toBeCloseTo(0.75)
  })

  it('returns an empty mask when the model output is flat', () => {
    const result = rawMaskToAlpha(new Float32Array([0.5, 0.5, 0.5, 0.5]), 2, 2)

    expect(Array.from(result.alpha)).toEqual([0, 0, 0, 0])
    expect(result.coverage).toBe(0)
  })

  it('handles non-finite output safely', () => {
    const result = rawMaskToAlpha(new Float32Array([Number.NaN, 1, 2, 3]), 2, 2)

    // NaN is ignored by the min/max scan and maps to a transparent pixel.
    expect(Array.from(result.alpha)).toEqual([0, 0, 128, 255])
    expect(result.coverage).toBe(0.5)
  })
})

describe('cleanAlpha', () => {
  it('snaps the extremes and leaves soft edges alone', () => {
    const result = cleanAlpha(new Uint8ClampedArray([0, 1, 2, 3, 100, 252, 253, 254, 255]))

    expect(Array.from(result)).toEqual([0, 0, 0, 3, 100, 252, 255, 255, 255])
  })

  it('does not mutate the input', () => {
    const input = new Uint8ClampedArray([1, 254])
    cleanAlpha(input)
    expect(Array.from(input)).toEqual([1, 254])
  })
})
