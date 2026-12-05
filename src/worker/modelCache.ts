const CACHE_NAME = 'picxel-models-v1'

export interface ModelProgress {
  loaded: number
  total: number
}

function concat(chunks: Uint8Array[], total: number): ArrayBuffer {
  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return merged.buffer
}

async function openCache(): Promise<Cache | null> {
  try {
    if (typeof caches === 'undefined') return null
    return await caches.open(CACHE_NAME)
  } catch {
    return null
  }
}

/**
 * Download a model, reporting bytes as they arrive, and keep a copy in Cache
 * Storage so the next visit starts instantly. Cache failures are never fatal:
 * the model still works for this session.
 */
export async function fetchModel(
  url: string,
  onProgress: (progress: ModelProgress) => void,
  signal: AbortSignal,
): Promise<ArrayBuffer> {
  const cache = await openCache()

  if (cache) {
    const cached = await cache.match(url)
    if (cached) {
      const buffer = await cached.arrayBuffer()
      const total = Number(cached.headers.get('content-length') || buffer.byteLength)
      onProgress({ loaded: buffer.byteLength, total })
      return buffer
    }
  }

  const response = await fetch(url, { signal, mode: 'cors' })
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? 'A model file is missing. Run "npm run models" or check your model URL.'
        : `Could not download the model (HTTP ${response.status}).`,
    )
  }

  const total = Number(response.headers.get('content-length') || 0)

  if (!response.body) {
    const buffer = await response.arrayBuffer()
    onProgress({ loaded: buffer.byteLength, total: total || buffer.byteLength })
    return buffer
  }

  // Clone before reading so the cache copy has an untouched body.
  const forCache = cache ? response.clone() : null
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let received = 0

  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
    chunks.push(value)
    received += value.byteLength
    onProgress({ loaded: received, total })
  }

  const buffer = concat(chunks, received)
  onProgress({ loaded: received, total: total || received })

  if (cache && forCache) {
    try {
      await cache.put(url, forCache)
    } catch {
      // Quota exceeded or private mode: just keep the in-memory copy.
    }
  }

  return buffer
}
