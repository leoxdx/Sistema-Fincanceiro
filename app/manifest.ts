import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lumina · Gestão Financeira',
    short_name: 'Lumina',
    description: 'Plataforma de gestão financeira e controle de estoque para consultórios odontológicos',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f4f7fc',
    theme_color: '#0062ff',
    icons: [
      {
        src: '/icon-lumina.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any'
      },
      {
        src: '/icon-lumina.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable'
      }
    ]
  }
}
