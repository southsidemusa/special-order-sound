import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Header from '@/components/Layout/Header';
import Navigation from '@/components/Layout/Navigation';
import PlayerBar from '@/components/Player/PlayerBar';
import { ThemeProvider } from '@/context/ThemeContext';
import { AudioProvider } from '@/context/AudioContext';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Special Order',
  description: 'Explore music through an interactive mind map',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider>
          <AudioProvider>
            <nav className="nav">
              <Header />
              <Navigation />
            </nav>
            {children}
            <PlayerBar />
          </AudioProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
