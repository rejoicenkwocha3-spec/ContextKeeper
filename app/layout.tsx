import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'ContextKeeper: the memory layer for AI agents', template: '%s | ContextKeeper' },
  description: 'ContextKeeper gives every AI agent a scoped, self-correcting memory for each user, and returns only what the next response needs.',
  openGraph: { title: 'ContextKeeper', description: 'Persistent, scoped memory for AI agents.', images: ['/logo.png'] },
};
export const viewport: Viewport = { themeColor: '#F9F9FB', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
