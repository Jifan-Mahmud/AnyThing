import './globals.css';
import { Geist, Geist_Mono } from 'next/font/google';
import ClientProviders from '../components/providers/ClientProviders';

const geist = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-mono',
});

export const metadata = {
  title: 'AnyThing — Photos, reels, stories, and live calls',
  description: 'Share photos, vertical reels, and 24-hour stories, message in real time, and call directly in the browser.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${geist.variable} ${geistMono.variable}`}>
      <body className={`${geist.className} bg-[#141415] text-[#ededed] antialiased min-h-screen selection:bg-[#ff2e83]/30 selection:text-[#ededed]`}>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
