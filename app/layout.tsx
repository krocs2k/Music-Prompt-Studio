import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { Toaster } from 'sonner';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import { WebVitals } from '@/components/WebVitals';
import { PWAInstaller } from '@/components/PWAInstaller';

const inter = Inter({ subsets: ['latin'] });

export const dynamic = 'force-dynamic';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#8b6914',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: 'Music Prompt Studio - Powered by AudioCopilot.app',
  description: 'Professional music prompt generation studio powered by AudioCopilot.app. Create high-quality prompts for music generation with advanced technical modifiers.',
  applicationName: 'Music Prompt Studio - Powered by AudioCopilot.app',
  keywords: ['music', 'AI', 'prompt generation', 'music production', 'lyrics', 'studio', 'Suno', 'AudioCopilot'],
  authors: [{ name: 'AudioCopilot.app' }],
  creator: 'AudioCopilot.app',
  publisher: 'AudioCopilot.app',
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-72x72.png', sizes: '72x72', type: 'image/png' },
      { url: '/icon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-144x144.png', sizes: '144x144', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/icon-144x144.png', sizes: '144x144', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
    title: 'Music Prompt Studio - Powered by AudioCopilot.app',
    description: 'Professional music prompt generation studio powered by AudioCopilot.app',
    siteName: 'Music Prompt Studio - Powered by AudioCopilot.app',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Music Prompt Studio - Powered by AudioCopilot.app',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Music Prompt Studio - Powered by AudioCopilot.app',
    description: 'Professional music prompt generation studio powered by AudioCopilot.app',
    images: ['/og-image.png'],
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Music Prompt Studio - AudioCopilot',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="light">
      <head>
        <script src="https://apps.abacus.ai/chatllm/appllm-lib.js"></script>
      </head>
      <body className={inter.className}>
        <Providers>{children}</Providers>
        <Toaster position="top-right" theme="light" richColors />
        <PWAInstaller />
        <GoogleAnalytics />
        <WebVitals />
      </body>
    </html>
  );
}
