import type { Metadata } from 'next';
import { DM_Sans, Manrope } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-manrope',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  title: 'Floormaster — Flooring & Construction Specialists in Sri Lanka',
  description:
    'From premium titanium flooring to precision concrete cutting, polishing, epoxy systems, and wooden flooring, Floormaster delivers durable flooring and construction solutions across Sri Lanka.',
  openGraph: {
    title: 'Floormaster — Floors That Define Your Space',
    description:
      'From premium titanium flooring to precision concrete cutting, polishing, epoxy systems, and wooden flooring, Floormaster delivers durable flooring and construction solutions across Sri Lanka.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Floormaster — Floors That Define Your Space',
    description:
      'From premium titanium flooring to precision concrete cutting, polishing, epoxy systems, and wooden flooring, Floormaster delivers durable flooring and construction solutions across Sri Lanka.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${dmSans.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

