#!/usr/bin/env node
/**
 * Minimal static server for the exported app (`out/`).
 * It adds the cross-origin isolation headers that multi-threaded WASM needs.
 * Use a real web server (Caddy/Nginx) or your host's header config in production.
 */
import { createReadStream } from 'node:fs'
import { access, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'

const root = normalize(join(process.cwd(), 'out'))
const port = Number(process.env.PORT || 4173)

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm',
  '.onnx': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
}

const isolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

try {
  await access(join(root, 'index.html'))
} catch {
  console.error('out/index.html is missing. Run "npm run build" first.')
  process.exit(1)
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost')
    let pathname = decodeURIComponent(url.pathname)
    if (pathname === '/') pathname = '/index.html'

    let file = normalize(join(root, pathname))
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403)
      res.end('Forbidden')
      return
    }

    try {
      const info = await stat(file)
      if (info.isDirectory()) file = join(file, 'index.html')
    } catch {
      // SPA-ish fallback for extensionless app routes.
      file = join(root, 'index.html')
    }

    const info = await stat(file)
    const ext = extname(file)
    const cache =
      ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable'

    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': cache,
      ...isolation,
    })
    createReadStream(file).pipe(res)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}).listen(port, () => {
  console.log(`Cutora preview: http://localhost:${port}`)
})
