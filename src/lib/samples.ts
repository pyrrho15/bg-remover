import type { SampleImage } from '../components/Uploader'

const base = import.meta.env.BASE_URL

export const SAMPLES: SampleImage[] = [
  {
    src: `${base}samples/portrait.jpg`,
    label: 'Portrait',
    fileName: 'portrait.jpg',
  },
  {
    src: `${base}samples/watch.jpg`,
    label: 'Product',
    fileName: 'watch.jpg',
  },
  {
    src: `${base}samples/dog.jpg`,
    label: 'Pet',
    fileName: 'dog.jpg',
  },
]
