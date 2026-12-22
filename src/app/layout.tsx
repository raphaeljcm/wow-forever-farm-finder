import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Forever Farm', template: '%s | Forever Farm' },
  description:
    'What’s worth farming and selling on the WoW: Forever PvP auction house, updated hourly.',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className="bg-background text-[15px] text-foreground">
        {children}
      </body>
    </html>
  );
}
