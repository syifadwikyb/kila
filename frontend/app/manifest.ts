import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kila',
    short_name: 'Kila',
    description: 'Radar urusan administrasi dan masa berlaku',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafaf9',
    theme_color: '#17663a',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
