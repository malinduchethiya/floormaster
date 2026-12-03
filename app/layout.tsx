import type { Metadata } from 'next';
import { Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display-arch',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans-arch',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono-arch',
});

export const metadata: Metadata = {
  title: 'Floor Master — Architectural Flooring & Surface Craft in Sri Lanka',
  description:
    'From architectural titanium flooring to diamond concrete cutting, polishing, seamless epoxy systems, timber flooring, and waterproofing across Sri Lanka.',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: 'Floor Master — Architectural Flooring & Surface Craft',
    description:
      'From architectural titanium flooring to diamond concrete cutting, polishing, seamless epoxy systems, timber flooring, and waterproofing across Sri Lanka.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Floor Master — Architectural Flooring & Surface Craft',
    description:
      'From architectural titanium flooring to diamond concrete cutting, polishing, seamless epoxy systems, timber flooring, and waterproofing across Sri Lanka.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
