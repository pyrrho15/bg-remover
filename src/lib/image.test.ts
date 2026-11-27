import { describe, expect, it } from 'vitest'
import {
  MAX_FILE_BYTES,
  fileBaseName,
  formatBytes,
  validateFile,
} from './image'

function fakeFile(overrides: Partial<File>): File {
  return {
    name: 'photo.jpg',
    type: 'image/jpeg',
    size: 1024,
    ...overrides,
  } as File
}

describe('validateFile', () => {
  it('accepts JPG, PNG, and WebP', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
      expect(validateFile(fakeFile({ type }))).toBeNull()
    }
  })

  it('rejects an empty file', () => {
    expect(validateFile(fakeFile({ size: 0 }))).toMatch(/empty/i)
  })

  it('rejects files over the limit', () => {
    expect(validateFile(fakeFile({ size: MAX_FILE_BYTES + 1 }))).toMatch(/limit/i)
  })

  it('rejects unsupported types', () => {
    expect(validateFile(fakeFile({ name: 'doc.pdf', type: 'application/pdf' }))).toMatch(
      /JPG, PNG, or WebP/i,
    )
  })

  it('gives a specific message for HEIC', () => {
    expect(validateFile(fakeFile({ name: 'IMG_0001.heic', type: 'image/heic' }))).toMatch(
      /HEIC/i,
    )
  })

  it('accepts a known extension when the browser leaves the MIME type empty', () => {
    expect(validateFile(fakeFile({ type: '', name: 'photo.png' }))).toBeNull()
  })
})

describe('format helpers', () => {
  it('formats file sizes', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2 KB')
    expect(formatBytes(10 * 1024 * 1024)).toBe('10.0 MB')
  })

  it('strips the extension and falls back to image', () => {
    expect(fileBaseName('holiday.photo.JPG')).toBe('holiday.photo')
    expect(fileBaseName('.jpg')).toBe('image')
  })

  it('removes path separators from the download name', () => {
    expect(fileBaseName('../../etc/passwd.jpg')).toBe('..-..-etc-passwd')
  })
})
