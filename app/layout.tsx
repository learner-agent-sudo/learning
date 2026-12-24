import type { Metadata, Viewport } from 'next';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/400-italic.css';
import '@fontsource/source-sans-3/500.css';
import '@fontsource/source-sans-3/600.css';
import '@fontsource/source-sans-3/700.css';
import '@fontsource/source-serif-4/400.css';
import '@fontsource/source-serif-4/600.css';
import './globals.css';
import { THEME_SCRIPT } from '@/lib/themeScript';

export const metadata: Metadata = {
  title: 'Learning portal',
  description: 'Courses in financial regulation, corporate and technology law.',
  // Added to an iPhone home screen, it opens full screen like an app.
  appleWebApp: { capable: true, title: 'Learning', statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0f2340' },
    { media: '(prefers-color-scheme: dark)', color: '#152034' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The theme script sets the `dark` class before hydration, so React must
  // not complain that <html> differs from the static HTML.
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
