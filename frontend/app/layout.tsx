import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Gate } from '@/components/Gate';
import '@fontsource-variable/lexend';
import './globals.css';

export const metadata: Metadata = { title: 'Kila', icons: { icon: '/icon.svg' } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Pasang tema sebelum halaman tampil supaya tidak berkedip.
const theme = `try{var t=localStorage.getItem('kila-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body>
        <Gate>{children}</Gate>
      </body>
    </html>
  );
}
