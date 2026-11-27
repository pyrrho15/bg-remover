const modelBase = process.env.NEXT_PUBLIC_MODEL_BASE_URL?.trim() || '/models'
const ortBase = process.env.NEXT_PUBLIC_ORT_BASE_URL?.trim() || '/ort/'

export const MODEL_BASE_URL = modelBase.replace(/\/$/, '')
export const ORT_BASE_URL = ortBase.endsWith('/') ? ortBase : `${ortBase}/`
