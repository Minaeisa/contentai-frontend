import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'ContentAI — AI-Powered Content Generation',
  description: 'Generate high-quality content with AI. Blog posts, emails, social media, and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'oklch(0.14 0.01 260)',
              color: 'oklch(0.96 0 0)',
              border: '1px solid oklch(1 0 0 / 8%)',
            },
          }}
        />
      </body>
    </html>
  );
}
