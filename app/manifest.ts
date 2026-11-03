import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ShopMate',
    short_name: 'ShopMate',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#f5f6f8',
    theme_color: '#0d7366',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
