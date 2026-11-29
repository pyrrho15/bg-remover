import type { NextConfig } from 'next'

const isolationHeaders = [
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
]

const nextConfig: NextConfig = {
  // The app is fully client-side. Static export keeps the browser-only privacy
  // story and lets the same build go to Cloudflare Pages, a VPS, or any CDN.
  output: 'export',
  reactStrictMode: true,
  agentRules: false,
  devIndicators: false,
  images: { unoptimized: true },
  // `next dev` supports custom headers; static export does not. Production
  // headers live in public/_headers (Cloudflare/Netlify) or the web server.
  async headers() {
    if (process.env.NODE_ENV !== 'development') return []
    return [{ source: '/:path*', headers: isolationHeaders }]
  },
}

export default nextConfig
