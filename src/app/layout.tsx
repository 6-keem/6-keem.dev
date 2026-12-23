import './globals.css';
import MyThemeProvider from '@/components/provider/ThemeProvider';
import { ScrollProvider } from '@/components/provider/ScrollProvider';
import { Metadata } from 'next';
import { baseDomain, blogDesc, blogName } from '@/config/const';
import { SessionProvider } from 'next-auth/react';
import { TocProvider } from '@/components/provider/TocProvider';
import ScrollTopOnNavFlag from '@/components/common/ScrollTopOnNavFlag';
import { Toaster as SonnerToaster } from '@/components/ui/sonner';

export async function generateMetadata(): Promise<Metadata> {
  const title = blogName;
  return {
    metadataBase: new URL(baseDomain),
    title,
    description: blogDesc,
    icons: {
      icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    },
    openGraph: {
      title,
      siteName: blogName,
    },
    twitter: {
      title,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full scroll-my-20 scroll-smooth bg-background" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen antialiased">
        <MyThemeProvider>
          <TocProvider>
            <ScrollProvider>
              <SessionProvider>
                <ScrollTopOnNavFlag />
                {children}
                <SonnerToaster position="top-center" />
              </SessionProvider>
            </ScrollProvider>
          </TocProvider>
        </MyThemeProvider>
      </body>
    </html>
  );
}
