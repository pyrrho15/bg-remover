import { useCallback, useEffect, useRef, useState } from 'react'
import type { ModelId } from '../lib/models'
import { validateFile } from '../lib/image'
import {
  canPreload,
  getRemover,
  SupersededError,
  type RemoveResult,
  type RemoveStatus,
} from '../lib/remover'

export type Phase = 'idle' | 'processing' | 'done' | 'error'

export interface RemoverResult extends RemoveResult {
  url: string
  modelId: ModelId
}

export interface RemoverState {
  phase: Phase
  fileName: string | null
  originalUrl: string | null
  result: RemoverResult | null
  status: RemoveStatus | null
  error: string | null
  fastReady: boolean
  isEnhancing: boolean
  start: (file: File, modelId: ModelId) => Promise<boolean>
  enhance: (modelId: ModelId) => Promise<void>
  reset: () => void
  clearError: () => void
}

function isCancellation(error: unknown): boolean {
  return (
    error instanceof SupersededError ||
    (error instanceof DOMException && error.name === 'AbortError')
  )
}

export function useRemover(): RemoverState {
  const [phase, setPhase] = useState<Phase>('idle')
  const [fileName, setFileName] = useState<string | null>(null)
  const [originalUrl, setOriginalUrl] = useState<string | null>(null)
  const [result, setResult] = useState<RemoverResult | null>(null)
  const [status, setStatus] = useState<RemoveStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [fastReady, setFastReady] = useState(false)

  const token = useRef(0)
  const fileRef = useRef<File | null>(null)
  const originalUrlRef = useRef<string | null>(null)
  const resultUrlRef = useRef<string | null>(null)
  const resultRef = useRef<RemoverResult | null>(null)

  const revokeOriginal = useCallback(() => {
    if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current)
    originalUrlRef.current = null
    setOriginalUrl(null)
  }, [])

  const revokeResult = useCallback(() => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current)
    resultUrlRef.current = null
    resultRef.current = null
    setResult(null)
  }, [])

  const showResult = useCallback((next: RemoveResult, modelId: ModelId) => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current)
    const url = URL.createObjectURL(next.blob)
    resultUrlRef.current = url
    const value: RemoverResult = { ...next, url, modelId }
    resultRef.current = value
    setResult(value)
  }, [])

  const start = useCallback(
    async (file: File, modelId: ModelId): Promise<boolean> => {
      const invalid = validateFile(file)
      if (invalid) {
        setError(invalid)
        return false
      }

      token.current += 1
      const request = token.current

      getRemover().cancel()
      revokeResult()
      revokeOriginal()

      const url = URL.createObjectURL(file)
      originalUrlRef.current = url
      fileRef.current = file
      setFileName(file.name)
      setOriginalUrl(url)
      setError(null)
      setPhase('processing')
      setStatus({ stage: 'preprocess', message: 'Reading image…', progress: null })

      try {
        const out = await getRemover().remove(file, modelId, (next) => {
          if (token.current === request) setStatus(next)
        })

        if (token.current !== request) return false
        showResult(out, modelId)
        if (modelId === 'fast') setFastReady(true)
        setPhase('done')
        setStatus(null)
        return true
      } catch (err) {
        if (token.current !== request || isCancellation(err)) return false
        setError(err instanceof Error ? err.message : 'Something went wrong.')
        setPhase(resultRef.current ? 'done' : 'error')
        setStatus(null)
        return false
      }
    },
    [revokeOriginal, revokeResult, showResult],
  )

  const enhance = useCallback(
    async (modelId: ModelId): Promise<void> => {
      const file = fileRef.current
      if (!file) return

      token.current += 1
      const request = token.current

      setError(null)
      setPhase('processing')
      setStatus({ stage: 'preprocess', message: 'Reading image…', progress: null })

      try {
        const out = await getRemover().remove(file, modelId, (next) => {
          if (token.current === request) setStatus(next)
        })

        if (token.current !== request) return
        showResult(out, modelId)
        setPhase('done')
        setStatus(null)
      } catch (err) {
        if (token.current !== request || isCancellation(err)) return
        setError(err instanceof Error ? err.message : 'Something went wrong.')
        setPhase(resultRef.current ? 'done' : 'error')
        setStatus(null)
      }
    },
    [showResult],
  )

  const reset = useCallback(() => {
    token.current += 1
    getRemover().cancel()
    revokeResult()
    revokeOriginal()
    fileRef.current = null
    setFileName(null)
    setPhase('idle')
    setStatus(null)
    setError(null)
  }, [revokeOriginal, revokeResult])

  const clearError = useCallback(() => setError(null), [])

  useEffect(() => {
    return getRemover().onPreloaded((modelId) => {
      if (modelId === 'fast') setFastReady(true)
    })
  }, [])

  useEffect(() => {
    if (!canPreload()) return
    const timer = window.setTimeout(() => getRemover().preload('fast'), 1500)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    return () => {
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current)
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current)
    }
  }, [])

  return {
    phase,
    fileName,
    originalUrl,
    result,
    status,
    error,
    fastReady,
    isEnhancing: phase === 'processing' && result !== null,
    start,
    enhance,
    reset,
    clearError,
  }
}
