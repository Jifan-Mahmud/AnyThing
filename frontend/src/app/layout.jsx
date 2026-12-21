import './globals.css';
import { Geist, Geist_Mono, Bricolage_Grotesque } from 'next/font/google';
import ClientProviders from '../components/providers/ClientProviders';

const geist = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist',
});

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-bricolage',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-mono',
});

export const metadata = {
  title: 'AnyThing — Photos, reels, stories, and live calls',
  description: 'Share photos, vertical reels, and 24-hour stories, message in real time, and call directly in the browser.',
  openGraph: {
    title: 'AnyThing — Photos, reels, stories, and live calls',
    description: 'Real-time social publishing, messaging, and WebRTC calls in one fast browser workspace.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${geist.variable} ${bricolage.variable} ${geistMono.variable}`}>
      <body className={`${geist.className} bg-[#111113] text-[#f2f1ef] antialiased min-h-[100dvh] selection:bg-[#ff2e83]/30 selection:text-[#f2f1ef]`}>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
