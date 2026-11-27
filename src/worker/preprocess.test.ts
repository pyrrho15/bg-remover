import { describe, expect, it } from 'vitest'
import { rgbaToCHW } from './preprocess'

describe('rgbaToCHW', () => {
  it('normalises pixels into three planar channels', () => {
    const rgba = new Uint8ClampedArray([
      255, 0, 0, 255, // red
      0, 255, 0, 255, // green
      0, 0, 255, 255, // blue
      255, 255, 255, 255, // white
    ])

    const out = rgbaToCHW(rgba, 2, [0, 0, 0], [1, 1, 1])

    expect(Array.from(out)).toEqual([
      1, 0, 0, 1,
      0, 1, 0, 1,
      0, 0, 1, 1,
    ])
  })

  it('applies mean and standard deviation per channel', () => {
    const rgba = new Uint8ClampedArray([255, 255, 255, 255])
    const out = rgbaToCHW(rgba, 1, [0.5, 0.5, 0.5], [0.5, 0.5, 0.5])

    expect(out[0]).toBeCloseTo(1)
    expect(out[1]).toBeCloseTo(1)
    expect(out[2]).toBeCloseTo(1)
  })

  it('ignores alpha and produces the expected tensor length', () => {
    const rgba = new Uint8ClampedArray(3 * 3 * 4).fill(0)
    const out = rgbaToCHW(rgba, 3, [0, 0, 0], [1, 1, 1])

    expect(out).toHaveLength(27)
  })
})
