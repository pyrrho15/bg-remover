import type { Metadata, Viewport } from 'next'
import './globals.css'

const title = 'Picxel — Remove image backgrounds in your browser'
const description =
  'Remove image backgrounds in seconds and download transparent PNGs. Picxel runs 100% in your browser — no uploads, no account, no image storage.'

export const metadata: Metadata = {
  metadataBase: new URL('https://picxel.io'),
  title,
  description,
  applicationName: 'Picxel',
  category: 'MultimediaApplication',
  alternates: { canonical: '/' },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'Picxel',
    url: '/',
    title,
    description,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Picxel — remove image backgrounds locally',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og-image.png'],
  },
}

export const viewport: Viewport = {
  themeColor: '#fafaf9',
  colorScheme: 'light',
}

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Picxel',
  url: 'https://picxel.io/',
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Any',
  browserRequirements:
    'Requires JavaScript, WebAssembly, and a modern browser. WebGPU is optional.',
  description:
    'Remove image backgrounds in your browser and download transparent PNGs. Images are never uploaded.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    '100% in-browser background removal',
    'Transparent PNG download',
    'No sign-up',
    'No image uploads',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        {children}
        <noscript>
          <div
            style={{
              maxWidth: 640,
              margin: '80px auto',
              padding: 24,
              fontFamily: 'system-ui, sans-serif',
            }}
          >
            <h1>Picxel needs JavaScript</h1>
            <p>
              Background removal runs locally in your browser, so JavaScript must be enabled. No
              image is ever uploaded.
            </p>
          </div>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  )
}
