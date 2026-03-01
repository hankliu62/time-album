import type { Metadata } from 'next';
import { Providers } from './providers';
import { getRoutePrefix } from '@/lib/route';
import './globals.css';

export const metadata: Metadata = {
  title: '时光相册',
  description: '让回忆更有仪式感',
  icons: {
    icon: `${getRoutePrefix()}/favicon.ico`,
    apple: `${getRoutePrefix()}/logo.webp`,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
