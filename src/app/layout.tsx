import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/frontend/components/layout/Navbar';
import { Footer } from '@/frontend/components/layout/Footer';

export const metadata: Metadata = {
  title: 'JobSync | Resume tailoring',
  description:
    'Compare your resume with a job description, review suggested edits, and download a tailored copy.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col font-sans bg-brand-paper text-brand-ink selection:bg-brand-mint selection:text-brand-ink">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
